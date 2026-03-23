/**
 * Analyze command - 分析单条医嘱，生成问诊问题
 */

import fs from 'fs';
import { generateQuestions } from '../../analyzer/generate-questions.js';
import { logger, ERROR_CODES, createFriendlyError } from '../../utils/logger.js';

/**
 * 分析医嘱并生成问诊问题
 * @param {string} input - 医嘱文本或文件路径
 * @param {Object} options - 命令选项
 */
export async function analyze(input, options) {
  // 设置静默模式环境变量
  if (options.quiet) {
    process.env.QUIET = 'true';
  }
  try {
    // 读取医嘱文本
    let ordersText = input;

    // 如果没有提供输入，检查 stdin
    if (!ordersText) {
      // 检查是否有 stdin 输入
      if (process.stdin.isTTY) {
        const friendlyError = createFriendlyError(ERROR_CODES.MISSING_PARAMETER, '缺少输入参数');
        logger.error(friendlyError.message, { Parameter: 'input' });
        console.error(`错误: ${friendlyError.message}`);
        process.exit(1);
      }
      ordersText = await readStdin();
    } else if (fs.existsSync(ordersText)) {
      // 如果是文件路径，读取文件
      try {
        ordersText = fs.readFileSync(ordersText, 'utf-8');
        logger.info('成功读取输入文件', { filePath: ordersText });
      } catch (fileError) {
        const friendlyError = createFriendlyError(ERROR_CODES.FILE_READ_ERROR, '无法读取输入文件', {
          filePath: ordersText,
        });
        logger.error(friendlyError.message, { filePath: ordersText, error: fileError.message });
        console.error(`错误: ${friendlyError.message}`);
        process.exit(1);
      }
    }

    // 验证医嘱文本
    if (!ordersText || ordersText.trim() === '') {
      const friendlyError = createFriendlyError(ERROR_CODES.INVALID_INPUT, '医嘱文本为空');
      logger.error(friendlyError.message);
      console.error(`错误: ${friendlyError.message}`);
      process.exit(1);
    }

    // 调用生成引擎
    logger.info('开始分析医嘱', { length: ordersText.length });
    const result = await generateQuestions(ordersText, {
      model: options.model,
      verbose: options.verbose || false,
    });

    logger.info('医嘱分析完成', { questionsCount: result.questions.length, conditionsCount: result.conditions.length });

    // 格式化输出
    const output = formatOutput(result, options.format || 'text');

    // 输出到终端或文件
    if (options.output) {
      try {
        fs.writeFileSync(options.output, output);
        logger.info('结果已保存到文件', { outputPath: options.output });
        console.log(`结果已保存到: ${options.output}`);
      } catch (writeError) {
        const friendlyError = createFriendlyError(ERROR_CODES.FILE_WRITE_ERROR, '无法写入输出文件', {
          outputPath: options.output,
        });
        logger.error(friendlyError.message, { outputPath: options.output, error: writeError.message });
        console.error(`错误: ${friendlyError.message}`);
        process.exit(1);
      }
    } else if (!options.quiet) {
      console.log(output);
    }
  } catch (error) {
    // 捕获未预期的错误
    logger.error('分析过程中发生未预期的错误', {
      message: error.message,
      stack: error.stack,
    });

    const friendlyError = createFriendlyError(
      ERROR_CODES.INTERNAL_ERROR,
      '分析过程中发生错误',
      { originalMessage: error.message },
    );

    if (!options.quiet) {
      console.error(`错误: ${friendlyError.message}`);
    }

    // 清理环境变量
    delete process.env.QUIET;
    process.exit(1);
  }
}

/**
 * 从 stdin 读取文本
 */
async function readStdin() {
  return new Promise((resolve, reject) => {
    let data = '';
    process.stdin.on('data', chunk => {
      data += chunk;
    });
    process.stdin.on('end', () => {
      resolve(data.trim());
    });
    process.stdin.on('error', reject);
  });
}

/**
 * 格式化输出结果
 */
function formatOutput(result, format) {
  switch (format) {
    case 'json':
      return JSON.stringify(result, null, 2);
    case 'text':
      return formatTextOutput(result);
    default:
      return JSON.stringify(result, null, 2);
  }
}

/**
 * 格式化为文本输出
 */
function formatTextOutput(result) {
  let output = '';

  output += `${'='.repeat(60)}\n`;
  output += '医嘱分析结果\n';
  output += `${'='.repeat(60)}\n\n`;

  if (result.conditions && result.conditions.length > 0) {
    output += '推断条件:\n';
    result.conditions.forEach(condition => {
      output += `${condition}\n`;
    });
    output += '\n';
  }

  output += '问诊问题:\n';
  output += `${'-'.repeat(40)}\n`;

  if (result.questions && result.questions.length > 0) {
    result.questions.forEach(question => {
      output += `[${question.category || '一般'}] ${question.text}\n`;
      if (question.priority) {
        output += `  优先级: ${question.priority}\n`;
      }
    });
  } else {
    output += '未生成问诊问题。\n';
  }

  output += `\n${'='.repeat(60)}\n`;

  return output;
}
