/**
 * LLM API 调用封装
 */

import axios from 'axios';
import { logger } from '../utils/logger.js';

/**
 * 使用 LLM 生成问诊问题
 * @param {string} ordersText - 医嘱文本
 * @param {string[]} conditions - 推断的条件
 * @param {Object} options - 选项
 * @returns {Array} 问题列表
 */
export async function generateQuestionsWithLLM(ordersText, conditions, options = {}) {
  const { model = 'gpt-3.5-turbo', verbose = false } = options;

  // 构建 prompt
  const prompt = buildPrompt(ordersText, conditions);

  if (verbose) {
    console.log('=== LLM Prompt ===');
    console.log(prompt);
    console.log('==================');
  }

  // 检查 API key
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    // 降级模式：使用 mock 数据
    logger.warn('OPENAI_API_KEY 未设置，使用 mock 数据');
    return getMockQuestions(ordersText, conditions);
  }

  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: model,
        messages: [
          { role: 'system', content: '你是一名专业的医生，擅长根据医嘱生成全面的问诊问题。' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      },
    );

    const { content } = response.data.choices[0].message;
    return parseLLMResponse(content);
  } catch (error) {
    logger.error('LLM API 调用失败:', { message: error.message });
    return getMockQuestions(ordersText, conditions);
  }
}

/**
 * 构建_prompt
 */
function buildPrompt(ordersText, conditions) {
  const conditionsStr = conditions.length > 0
    ? `推断的诊断/症状: ${conditions.join(', ')}`
    : '未推断出明确的诊断/症状';

  return `根据以下医嘱和推断的诊断/症状，生成一组针对性的问诊问题，用于辅助首问和病历书写。

${conditionsStr}

医嘱内容:
${ordersText}

要求:
1. 问题应覆盖以下类别:
   - 过敏史（药品、食物等）
   - 现病史（症状持续时间、严重程度等）
   - 既往史（相关疾病、手术史等）
   - 用药史（当前用药、不良反应等）
   - 禁忌症（特定情况下的用药禁忌）
   - 其他相关问题

2. 每个问题应明确、具体
3. 按照重要性排序

输出格式（JSON）:
{
  "questions": [
    {
      "category": "类别名",
      "text": "问题文本",
      "priority": "高/中/低"
    }
  ]
}

请直接输出 JSON 格式，不要包含其他内容。`;
}

/**
 * 解析 LLM 响应
 */
function parseLLMResponse(content) {
  try {
    // 尝试提取 JSON
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const json = JSON.parse(jsonMatch[0]);
      return json.questions || [];
    }
  } catch (e) {
    // 解析失败，返回空数组
  }

  return [];
}

/**
 * Mock 数据（API 不可用时使用）
 */
function getMockQuestions(ordersText, conditions) {
  // 基于医嘱内容生成简单的 mock 问题
  const questions = [];

  // 常见问题模板
  const commonQuestions = [
    { category: '过敏史', text: '您对本次医嘱中的药品是否过敏？', priority: '高' },
    { category: '现病史', text: '这些症状持续了多久？', priority: '高' },
    { category: '用药史', text: '您目前是否正在服用其他药物？', priority: '中' },
    { category: '禁忌症', text: 'women: 是否怀孕或计划怀孕？', priority: '高' },
  ];

  // 根据条件添加特定问题
  if (conditions.some(c => c.includes('感染') || c.includes('炎症'))) {
    questions.push({ category: '感染相关', text: '近期是否有发热、局部红肿等症状？', priority: '中' });
  }

  if (conditions.some(c => c.includes('血压') || c.includes('高血压'))) {
    questions.push({ category: '心血管', text: '是否有头晕、头痛、胸闷等症状？', priority: '中' });
  }

  // 添加通用问题
  questions.push(...commonQuestions);

  return questions;
}
