/**
 * 问题生成路由
 */

import express from 'express';
import { generateQuestions } from '../../analyzer/generate-questions.js';
import { logger, ERROR_CODES, createFriendlyError } from '../../utils/logger.js';

const router = express.Router();

/**
 * 批量处理医嘱，支持并发
 */
async function processOrdersBatch(ordersArray, options = {}) {
  // 并发控制：同时处理最多 5 个请求
  const MAX_CONCURRENT = 5;
  const results = [];

  for (let i = 0; i < ordersArray.length; i += MAX_CONCURRENT) {
    const batch = ordersArray.slice(i, i + MAX_CONCURRENT);

    const batchResults = await Promise.all(batch.map(async orderText => {
      try {
        const result = await generateQuestions(orderText, options || {});
        return {
          orders: orderText,
          ...result,
        };
      } catch (orderError) {
        logger.error('单条医嘱处理失败', {
          ordersLength: orderText.length,
          error: orderError.message,
        });
        return {
          orders: orderText,
          error: orderError.message,
        };
      }
    }));

    results.push(...batchResults);
    logger.debug('批量处理完成', { processed: batchResults.length });
  }

  return results;
}

/**
 * POST /api/questions
 * 生成问诊问题
 */
router.post('/', async (req, res) => {
  try {
    const { orders, options } = req.body;

    // 验证请求
    if (!orders) {
      logger.warn('API 请求缺少 orders 参数', { remoteAddress: req.ip });
      return res.status(400).json({
        success: false,
        error: createFriendlyError(ERROR_CODES.MISSING_PARAMETER, '缺少 orders 参数'),
      });
    }

    // 验证 orders 类型
    if (typeof orders === 'string') {
      if (orders.trim() === '') {
        logger.warn('API 请求的 orders 参数为空', { remoteAddress: req.ip });
        return res.status(400).json({
          success: false,
          error: createFriendlyError(ERROR_CODES.INVALID_INPUT, 'orders 参数不能为空'),
        });
      }
    } else if (!Array.isArray(orders)) {
      logger.warn('API 请求的 orders 参数格式错误', {
        remoteAddress: req.ip,
        type: typeof orders,
      });
      return res.status(400).json({
        success: false,
        error: createFriendlyError(ERROR_CODES.INVALID_FORMAT, 'orders 参数必须是字符串或数组'),
      });
    }

    // 处理单条或批量医嘱
    const ordersArray = Array.isArray(orders) ? orders : [orders];

    logger.info('处理 API 问诊问题生成请求', { orderCount: ordersArray.length, remoteAddress: req.ip });

    const results = await processOrdersBatch(ordersArray, options);

    res.json({
      success: true,
      data: {
        results,
      },
    });

    logger.info('API 请求处理完成', { orderCount: results.length });
  } catch (error) {
    logger.error('生成问诊问题失败', {
      message: error.message,
      stack: error.stack,
    });
    res.status(500).json({
      success: false,
      error: createFriendlyError(ERROR_CODES.INTERNAL_ERROR, '生成问诊问题失败', {
        originalMessage: error.message,
      }),
    });
  }
});

export default router;
