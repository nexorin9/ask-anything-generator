/**
 * 统一日志工具
 * 支持控制台输出和文件日志记录
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = __filename.substring(0, __filename.lastIndexOf('/'));
const projectRoot = __dirname.substring(0, __dirname.lastIndexOf('/'));

// 日志级别
export const LOG_LEVELS = {
  ERROR: 40,
  WARN: 30,
  INFO: 20,
  DEBUG: 10,
};

// 当前日志级别（可通过环境变量设置）
const logLevel = LOG_LEVELS[(process.env.LOG_LEVEL || 'INFO').toUpperCase()] || LOG_LEVELS.INFO;

// 全局静默模式（通过环境变量控制）
const isQuiet = process.env.QUIET === 'true' || process.argv.includes('--quiet');

// 确保日志目录存在
function ensureLogDirectory() {
  const logDir = path.join(projectRoot, 'data', 'logs');
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }
}

// 获取日志文件路径
function getLogFilePath() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return path.join(projectRoot, 'data', 'logs', `${year}${month}${day}.log`);
}

// 写入文件日志
function writeLogFile(message) {
  try {
    ensureLogDirectory();
    const logFile = getLogFilePath();
    fs.appendFileSync(logFile, `${message}\n`);
  } catch (error) {
    // 忽略文件日志错误，避免影响主流程
    console.error('日志写入失败:', error.message);
  }
}

// 获取文件名（去除路径）
function _getFileName(fullPath) {
  try {
    const parts = fullPath.split('/');
    return parts[parts.length - 1];
  } catch {
    return 'unknown';
  }
}

// 函数保留以支持未来可能的用法
// eslint-disable-next-line camelcase, no-unused-vars
function _unused__getFileName(fullPath) {
  return _getFileName(fullPath);
}

// 格式化日志消息
function formatMessage(level, message, context = {}) {
  const timestamp = new Date().toISOString();
  const levelStr = level.padEnd(5);
  let msg = `[${timestamp}] ${levelStr} ${message}`;

  // 添加上下文信息
  if (Object.keys(context).length > 0) {
    msg += ` ${JSON.stringify(context)}`;
  }

  return msg;
}

/**
 * 日志工具
 */
export const logger = {
  /**
   * 错误级别日志
   */
  error(message, context = {}) {
    if (logLevel >= LOG_LEVELS.ERROR && !isQuiet) {
      const formatted = formatMessage('ERROR', message, context);
      console.error(formatted);
      writeLogFile(formatted);
    }
  },

  /**
   * 警告级别日志
   */
  warn(message, context = {}) {
    if (logLevel >= LOG_LEVELS.WARN && !isQuiet) {
      const formatted = formatMessage('WARN', message, context);
      console.warn(formatted);
      writeLogFile(formatted);
    }
  },

  /**
   * 信息级别日志
   */
  info(message, context = {}) {
    if (logLevel >= LOG_LEVELS.INFO && !isQuiet) {
      const formatted = formatMessage('INFO', message, context);
      console.log(formatted);
      writeLogFile(formatted);
    }
  },

  /**
   * 调试级别日志
   */
  debug(message, context = {}) {
    if (logLevel >= LOG_LEVELS.DEBUG && !isQuiet) {
      const formatted = formatMessage('DEBUG', message, context);
      console.debug(formatted);
      writeLogFile(formatted);
    }
  },

  /**
   * 读取最近的日志
   */
  readRecentLogs(hours = 24) {
    try {
      ensureLogDirectory();
      const logFile = getLogFilePath();
      if (fs.existsSync(logFile)) {
        const content = fs.readFileSync(logFile, 'utf-8');
        const lines = content.split('\n').filter(line => line.trim());
        const now = Date.now();
        return lines.filter(line => {
          try {
            const timestamp = new Date(line.substring(1, 20)).getTime();
            return now - timestamp <= hours * 3600 * 1000;
          } catch {
            return true;
          }
        });
      }
      return [];
    } catch {
      return [];
    }
  },

  /**
   * 清除旧日志
   */
  clearLogs(days = 7) {
    try {
      ensureLogDirectory();
      const logDir = path.join(projectRoot, 'data', 'logs');
      const files = fs.readdirSync(logDir);
      const now = Date.now();

      files.forEach(file => {
        if (file.endsWith('.log')) {
          const filePath = path.join(logDir, file);
          const stats = fs.statSync(filePath);
          if (now - stats.mtimeMs > days * 24 * 3600 * 1000) {
            fs.unlinkSync(filePath);
          }
        }
      });
    } catch (error) {
      // 忽略清理错误
    }
  },
};

/**
 * 错误码定义
 */
export const ERROR_CODES = {
  // 文件相关错误
  FILE_NOT_FOUND: 'FILE_NOT_FOUND',
  FILE_READ_ERROR: 'FILE_READ_ERROR',
  FILE_WRITE_ERROR: 'FILE_WRITE_ERROR',

  // API 相关错误
  API_NOT_CONFIGURED: 'API_NOT_CONFIGURED',
  API_REQUEST_FAILED: 'API_REQUEST_FAILED',
  API_TIMEOUT: 'API_TIMEOUT',

  // 验证错误
  INVALID_INPUT: 'INVALID_INPUT',
  MISSING_PARAMETER: 'MISSING_PARAMETER',
  INVALID_FORMAT: 'INVALID_FORMAT',

  // 内部错误
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  UNEXPECTED_ERROR: 'UNEXPECTED_ERROR',

  // LLM 相关错误
  LLM_RESPONSE_PARSE_ERROR: 'LLM_RESPONSE_PARSE_ERROR',
  LLM_RATE_LIMIT: 'LLM_RATE_LIMIT',
};

/**
 * 创建用户友好的错误消息
 */
export function createFriendlyError(errorCode, message, details = {}) {
  const friendlyMessages = {
    FILE_NOT_FOUND: '文件不存在，请检查路径是否正确',
    FILE_READ_ERROR: '无法读取文件，请检查文件权限',
    FILE_WRITE_ERROR: '无法写入文件，请检查目录权限',
    API_NOT_CONFIGURED: 'API 未配置，请设置环境变量 OPENAI_API_KEY',
    API_REQUEST_FAILED: 'API 请求失败，请检查网络连接和 API 密钥',
    API_TIMEOUT: 'API 请求超时，请稍后重试',
    INVALID_INPUT: '输入格式无效，请检查输入内容',
    MISSING_PARAMETER: '缺少必需参数，请检查请求格式',
    INVALID_FORMAT: '数据格式无效，请检查数据结构',
    INTERNAL_ERROR: '服务器内部错误，请联系管理员',
    UNEXPECTED_ERROR: '发生意外错误，请稍后重试',
    LLM_RESPONSE_PARSE_ERROR: '无法解析 API 响应，请稍后重试',
    LLM_RATE_LIMIT: 'API 请求频率超限，请降低请求频率',
  };

  return {
    code: errorCode,
    message: friendlyMessages[errorCode] || message || '发生未知错误',
    details,
    timestamp: new Date().toISOString(),
  };
}

/**
 * 统一错误处理中间件（用于 Express）
 */
export function errorMiddleware(err, req, res) {
  // 如果错误已经包含 friendlyError 属性，使用它
  if (err.friendlyError) {
    logger.error(err.message, { Stack: err.stack });
    return res.status(err.statusCode || 500).json({
      success: false,
      error: err.friendlyError,
    });
  }

  // 默认错误处理
  logger.error('未处理的错误', {
    Message: err.message,
    Stack: err.stack,
    URL: req.url,
    Method: req.method,
  });

  res.status(err.statusCode || 500).json({
    success: false,
    error: createFriendlyError(
      ERROR_CODES.INTERNAL_ERROR,
      '服务器内部错误',
      { OriginalMessage: err.message },
    ),
  });
}
