/**
 * 问诊问题生成引擎
 * 整合医嘱解析和 LLM 调用，生成结构化问诊问题清单
 */

import { parseOrders } from './parse-orders.js';
import { extractConditions } from './extract-conditions.js';
import { generateQuestionsWithLLM } from '../llm/api.js';

/**
 * 从医嘱文本生成问诊问题
 * @param {string} ordersText - 医嘱文本
 * @param {Object} options - 选项
 * @returns {Object} 问题列表
 */
export async function generateQuestions(ordersText, options = {}) {
  // 解析医嘱
  const parsedOrders = parseOrders(ordersText);

  // 提取条件
  const conditions = extractConditions(parsedOrders);

  // 调用 LLM 生成问题
  const questions = await generateQuestionsWithLLM(ordersText, conditions, options);

  return {
    conditions,
    questions,
    parsedOrders,
  };
}
