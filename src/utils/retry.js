/**
 * 重试工具函数
 * 为异步操作添加重试机制
 */

/**
 * 带重试的异步函数执行
 * @param {Function} fn - 异步函数
 * @param {Object} options - 选项
 * @param {number} options.maxRetries - 最大重试次数（默认 3）
 * @param {number} options.retryDelay - 重试延迟（毫秒，默认 1000）
 * @param {Function} options.onRetry - 重试时的回调
 * @returns {Promise} 执行结果
 */
export async function withRetry(fn, options = {}) {
  const {
    maxRetries = 3,
    retryDelay = 1000,
    onRetry,
  } = options;

  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await fn();
      return result;
    } catch (error) {
      lastError = error;

      // 如果不是最后一次尝试，记录重试
      if (attempt < maxRetries) {
        if (onRetry) {
          onRetry(attempt, error);
        }
        // 等待后重试
        await new Promise(resolve => setTimeout(resolve, retryDelay * attempt));
      }
    }
  }

  throw lastError;
}

/**
 * 批量并发控制器
 * 限制并发数量并提供进度跟踪
 */
export class ConcurrentController {
  constructor(maxConcurrent = 5) {
    this.maxConcurrent = maxConcurrent;
    this.active = 0;
    this.queue = [];
    this.results = [];
    this.completed = 0;
    this.total = 0;
  }

  /**
   * 添加任务到队列
   */
  add(taskFn, onComplete) {
    this.queue.push({ taskFn, onComplete });
  }

  /**
   * 启动队列处理
   */
  async start(onProgress) {
    this.total = this.queue.length;
    this.completed = 0;

    // 启动初始任务
    for (let i = 0; i < Math.min(this.maxConcurrent, this.queue.length); i++) {
      this.runNext();
    }

    // 等待所有任务完成
    return new Promise(resolve => {
      const checkComplete = () => {
        if (this.completed >= this.total) {
          resolve(this.results);
        } else if (onProgress) {
          onProgress(this.completed, this.total);
          setTimeout(checkComplete, 100);
        }
      };
      checkComplete();
    });
  }

  /**
   * 运行队列中的下一个任务
   */
  runNext() {
    if (this.queue.length === 0 || this.active >= this.maxConcurrent) {
      return;
    }

    this.active++;
    const { taskFn, onComplete } = this.queue.shift();

    taskFn()
      .then(result => {
        this.active--;
        this.completed++;
        if (onComplete) {
          onComplete(result);
        }
        this.runNext();
      })
      .catch(error => {
        this.active--;
        this.completed++;
        if (onComplete) {
          onComplete(null, error);
        }
        this.runNext();
      });
  }
}
