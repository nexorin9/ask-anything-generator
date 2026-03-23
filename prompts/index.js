/**
 * Prompt 模板导出
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// 获取当前模块目录
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * 读取 prompt 模板
 */
export function readPrompt(name) {
  const templatePath = path.join(__dirname, `${name}.txt`);
  return fs.readFileSync(templatePath, 'utf-8');
}

/**
 * 构建 prompt
 */
export function buildPrompt(ordersText, conditions, templateName = 'default') {
  let template = readPrompt(templateName);

  // 替换变量
  const conditionsStr = conditions.length > 0
    ? conditions.join(', ')
    : '未推断出明确的诊断/症状';

  template = template.replace('{ordersText}', ordersText);
  template = template.replace('{conditions}', conditionsStr);

  return template;
}
