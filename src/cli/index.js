#!/usr/bin/env node

import { program } from 'commander';

program
  .name('ask-anything')
  .description('医嘱-问诊问题生成器 - 自动从医嘱文本生成患者应该被询问的问题清单')
  .version('1.0.0');

// 全局参数
program
  .option('-i, --input <type>', '输入文件或文本')
  .option('-o, --output <file>', '输出文件')
  .option('-m, --model <model>', '模型选择', 'gpt-3.5-turbo')
  .option('-q, --quiet', '静默模式，不显示输出');

// Analyze 命令
program
  .command('analyze')
  .description('分析单条医嘱，生成问诊问题')
  .argument('[input]', '医嘱文本或文件路径')
  .option('-o, --output <file>', '输出文件')
  .option('-m, --model <model>', '模型选择', 'gpt-3.5-turbo')
  .option('-v, --verbose', '显示详细解析信息')
  .option('-f, --format <type>', '输出格式 (text/json)', 'text')
  .option('-q, --quiet', '静默模式，不显示输出')
  .action(async (input, options) => {
    const commands = await import('./commands/analyze.js');
    await commands.analyze(input, options);
  });

// Batch 命令
program
  .command('batch')
  .description('批量分析医嘱，从文件读取多条记录')
  .argument('<file>', '输入文件路径 (CSV 或文本)')
  .option('-o, --output <file>', '输出文件')
  .option('-m, --model <model>', '模型选择', 'gpt-3.5-turbo')
  .option('-p, --parallel <number>', '并行处理数量', '5')
  .option('-r, --retries <number>', '失败重试次数', '3')
  .option('-q, --quiet', '静默模式，不显示进度')
  .action(async (file, options) => {
    const commands = await import('./commands/batch.js');
    await commands.batch(file, options);
  });

// 处理命令
program.parse(process.argv);
