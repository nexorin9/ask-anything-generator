#!/usr/bin/env node

import express from 'express';
import cors from 'cors';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'url';
import {
  logger, errorMiddleware,
} from '../utils/logger.js';

// 静态文件服务

// 加载路由
import questionsRouter from './routes/questions.js';

// 解析命令行参数
const args = parseArgs({
  options: {
    port: { type: 'string', default: '3000' },
    host: { type: 'string', default: 'localhost' },
  },
  strict: true,
});

const port = parseInt(args.values.port);
const { host } = args.values;

// 创建 Express 应用
const app = express();

// 中间件
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
const __filename = fileURLToPath(import.meta.url);
const __dirname = __filename.substring(0, __filename.lastIndexOf('/'));
const projectRoot = __dirname.substring(0, __dirname.lastIndexOf('/'));

app.use(express.static(`${projectRoot}/public`));

// 默认路由
app.get('/', (req, res) => {
  res.redirect('/index.html');
});

// 健康检查接口
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 路由
app.use('/api/questions', questionsRouter);

// 统一错误处理中间件
app.use(errorMiddleware);

// 启动服务器
app.listen(port, host, () => {
  logger.info('服务器启动成功', { port, host });
  console.log(`服务器启动在 http://${host}:${port}`);
  console.log('健康检查: http://localhost:%d/health', port);
  console.log('问题生成: http://localhost:%d/api/questions', port);
  console.log('Web UI: http://localhost:%d/', port);
});

// 处理未捕获的错误
process.on('uncaughtException', error => {
  logger.error('未捕获的异常', {
    message: error.message,
    stack: error.stack,
  });
  console.error('未捕获的异常:', error.message);
});

process.on('unhandledRejection', reason => {
  logger.error('未处理的 Promise 拒绝', {
    reason: reason instanceof Error ? reason.message : reason,
  });
  console.error('未处理的 Promise 拒绝:', reason);
});
