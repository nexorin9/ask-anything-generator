/**
 * Batch command - 批量分析医嘱
 */

import fs from 'fs';
import { generateQuestions } from '../../analyzer/generate-questions.js';
import { logger, ERROR_CODES, createFriendlyError } from '../../utils/logger.js';
import { withRetry } from '../../utils/retry.js';

/**
 * 批量分析医嘱
 * @param {string} filePath - 输入文件路径
 * @param {Object} options - 命令选项
 */
export async function batch(filePath, options) {
  try {
    // 检查文件是否存在
    if (!fs.existsSync(filePath)) {
      const friendlyError = createFriendlyError(ERROR_CODES.FILE_NOT_FOUND, '文件不存在', { filePath });
      logger.error(friendlyError.message, { filePath });
      console.error(`错误: ${friendlyError.message}`);
      process.exit(1);
    }

    // 读取文件
    let content;
    try {
      content = fs.readFileSync(filePath, 'utf-8');
      logger.info('成功读取输入文件', { filePath, fileSize: content.length });
    } catch (readError) {
      const friendlyError = createFriendlyError(ERROR_CODES.FILE_READ_ERROR, '无法读取输入文件', { filePath });
      logger.error(friendlyError.message, { filePath, error: readError.message });
      console.error(`错误: ${friendlyError.message}`);
      process.exit(1);
    }

    const records = parseInputFile(filePath, content);

    if (records.length === 0) {
      logger.warn('未找到可分析的医嘱记录', { filePath });
      console.log('未找到可分析的医嘱记录');
      return;
    }

    logger.info('开始批量分析', { recordCount: records.length, filePath });

    // 批量处理
    const results = await processBatch(records, options);

    logger.info('批量分析完成', { recordCount: results.length });

    // 格式化输出
    const output = formatBatchOutput(results, options.outputFormat || 'json');

    // 输出到终端或文件
    if (options.output) {
      try {
        fs.writeFileSync(options.output, output);
        logger.info('结果已保存到文件', { outputPath: options.output });
        console.log(`\n结果已保存到: ${options.output}`);

        // 保存详细结果到文件
        const detailsPath = `${options.output.replace(/\.[^/.]+$/, '')}_details.json`;
        fs.writeFileSync(detailsPath, JSON.stringify(results, null, 2));
        logger.info('详细结果已保存', { detailsPath });
        console.log(`详细结果已保存到: ${detailsPath}`);
      } catch (writeError) {
        const friendlyError = createFriendlyError(ERROR_CODES.FILE_WRITE_ERROR, '无法写入输出文件', { outputPath: options.output });
        logger.error(friendlyError.message, { outputPath: options.output, error: writeError.message });
        console.error(`错误: ${friendlyError.message}`);
        process.exit(1);
      }
    } else if (!options.quiet) {
      console.log(output);
    }
  } catch (error) {
    // 捕获未预期的错误
    logger.error('批量分析过程中发生未预期的错误', {
      message: error.message,
      stack: error.stack,
    });

    const friendlyError = createFriendlyError(
      ERROR_CODES.INTERNAL_ERROR,
      '批量分析过程中发生错误',
      { originalMessage: error.message },
    );

    if (!options.quiet) {
      console.error(`错误: ${friendlyError.message}`);
    }
    process.exit(1);
  }
}

/**
 * 解析输入文件
 */
function parseInputFile(filePath, content) {
  const records = [];
  const ext = filePath.toLowerCase().split('.').pop();

  if (ext === 'csv') {
    // 解析 CSV
    const lines = content.trim().split('\n');
    if (lines.length < 1) {
      logger.warn('CSV 文件格式错误', { filePath, lineCount: lines.length });
      throw new Error('CSV 文件格式无效');
    }

    const header = lines[0].toLowerCase().split(',').map(h => h.trim());

    // 查找关键列
    const idIndex = header.findIndex(h => h.includes('id') || h.includes('patient'));
    const ordersIndex = header.findIndex(h => h.includes('orders') || h.includes('医嘱') || h.includes('处方'));

    if (ordersIndex === -1) {
      const friendlyError = createFriendlyError(ERROR_CODES.INVALID_FORMAT, 'CSV 文件缺少医嘱列', { filePath });
      logger.error(friendlyError.message, { filePath, header });
      throw new Error(friendlyError.message);
    }

    for (let i = 1; i < lines.length; i++) {
      try {
        const values = parseCSVLine(lines[i]);
        const record = {
          id: idIndex !== -1 && values[idIndex] ? values[idIndex].trim() : `record_${i}`,
          orders: values[ordersIndex] ? values[ordersIndex].trim() : '',
        };
        if (record.orders) {
          records.push(record);
        }
      } catch (parseError) {
        logger.warn('解析 CSV 行失败', { line: i, error: parseError.message });
      }
    }
  } else {
    // 解析文本文件，每行一条医嘱
    const lines = content.trim().split('\n').filter(line => line.trim());
    if (lines.length === 0) {
      logger.warn('文本文件为空', { filePath });
      return records;
    }
    lines.forEach((line, index) => {
      records.push({
        id: `record_${index + 1}`,
        orders: line.trim(),
      });
    });
  }

  logger.info('输入文件解析完成', { filePath, recordCount: records.length });
  return records;
}

/**
 * 解析 CSV 行
 */
function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result.map(v => v.replace(/^"|"$/g, ''));
}

/**
 * 批量处理医嘱
 */
async function processBatch(records, options) {
  const results = [];
  const parallel = parseInt(options.parallel) || 5;
  const quiet = options.quiet || false;
  const maxRetries = parseInt(options.retries) || 3;

  // 进度条字符
  const progressBarWidth = 30;

  // 分批处理
  for (let i = 0; i < records.length; i += parallel) {
    const batch = records.slice(i, i + parallel);
    const current = Math.min(i + parallel, records.length);

    if (!quiet) {
      // 计算进度百分比
      const percentage = Math.min((current / records.length) * 100, 100);
      const filled = Math.round((percentage / 100) * progressBarWidth);
      const bar = '█'.repeat(filled) + '░'.repeat(progressBarWidth - filled);
      process.stdout.write(`\r[${bar}] ${current}/${records.length} (${Math.round(percentage)}%)  `);
    }

    try {
      const batchResults = await Promise.all(batch.map(record =>
        // 使用重试机制
        withRetry(() => generateQuestions(record.orders, {
          model: options.model,
          verbose: false,
        }), {
          maxRetries: maxRetries,
          retryDelay: 500,
          onRetry: (attempt, error) => {
            logger.warn('LLM 调用重试', { id: record.id, attempt, error: error.message });
          },
        }).then(result => ({
          id: record.id,
          orders: record.orders,
          ...result,
        })).catch(error => {
          logger.error('单条医嘱处理失败', { id: record.id, error: error.message });
          return {
            id: record.id,
            orders: record.orders,
            error: error.message,
          };
        })));

      results.push(...batchResults);
    } catch (batchError) {
      logger.error('批量处理失败', { batchIndex: i, error: batchError.message });
      throw batchError;
    }
  }

  if (!quiet) {
    console.log('\n处理完成！');
  }

  return results;
}

/**
 * 格式化批量输出
 */
function formatBatchOutput(results, format) {
  switch (format) {
    case 'json':
      return JSON.stringify(results, null, 2);
    case 'csv':
      return formatCSVOutput(results);
    default:
      return JSON.stringify(results, null, 2);
  }
}

/**
 * 格式化为 CSV 输出
 */
function formatCSVOutput(results) {
  let csv = 'id,orders,conditions,questions,category,priority\n';

  results.forEach(result => {
    const conditions = result.conditions ? JSON.stringify(result.conditions) : '';
    (result.questions || []).forEach(q => {
      const row = [
        result.id,
        `"${(result.orders || '').replace(/"/g, '""')}"`,
        `"${conditions.replace(/"/g, '""')}"`,
        `"${(q.text || '').replace(/"/g, '""')}"`,
        q.category || '',
        q.priority || '',
      ].join(',');
      csv += `${row}\n`;
    });
  });

  return csv;
}
