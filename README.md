# 医嘱-问诊问题生成器 (Ask Anything Generator)

自动从医嘱文本生成患者应该被询问的问题清单，辅助首问和病历书写完整性。

## 功能特性

- **智能解析医嘱**：提取药品名称、剂量、用法等关键信息
- **条件反推**：从医嘱中反推可能的诊断/症状
- **AI 生成问题**：使用 LLM 自动生成针对性的问诊问题
- **CLI 工具**：支持单条和批量医嘱分析
- **Web API**：提供 RESTful API 接口
- **Web UI**：简单的图形化界面

## 安装

```bash
cd ask-anything-generator
npm install
```

## 使用

### CLI 使用

```bash
# 查看帮助
node bin/cli.js --help

# 单条医嘱分析（从文件）
node bin/cli.js analyze --input examples/sample-orders.txt

# 单条医嘱分析（从 stdin）
echo "青霉素 80万单位 im bid" | node bin/cli.js analyze

# 批量分析
node bin/cli.js batch --input examples/test-cases.csv

# 指定模型
node bin/cli.js analyze --input "阿莫西林 0.5g po tid" --model gpt-4
```

### Web API 使用

```bash
# 启动服务
npm start

# 或指定端口
npm run dev -- --port 3000

# 访问 Web UI
# http://localhost:3000

# API 端点
POST /questions
{
  "orders": "青霉素 80万单位 im bid"
}
```

### 环境变量

```bash
# .env 文件
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-4-mini
```

## 配置说明

### CLI 配置

```bash
# 指定输入文件
node bin/cli.js analyze --input <file>

# 指定输出文件
node bin/cli.js analyze --output result.json

# 指定模型
node bin/cli.js analyze --model gpt-4

# 显示详细解析信息
node bin/cli.js analyze --verbose
```

### Web API 配置

```bash
# 启动服务（默认端口 3000）
npm start

# 指定端口
node src/api/index.js --port 8080

# 指定 host
node src/api/index.js --host 0.0.0.0
```

## 项目结构

```
ask-anything-generator/
├── src/
│   ├── cli/          # CLI 命令实现
│   ├── analyzer/     # 医嘱解析模块
│   ├── llm/          # LLM 集成
│   ├── api/          # Web API
│   └── utils/        # 工具函数
├── public/           # Web UI 静态文件
├── prompts/          # LLM prompt 模板
├── examples/         # 示例数据
├── data/             # 运行时数据
├── bin/              # 可执行文件
└── package.json
```

## API 文档

### POST /questions

生成问诊问题

**请求体**

```json
{
  "orders": "青霉素 80万单位 im bid",
  "options": {
    "model": "gpt-3.5-turbo",
    "verbose": false
  }
}
```

**请求体参数**

| 参数 | 类型 | 说明 |
|------|------|------|
| orders | string/array | 医嘱文本或数组 |
| options | object | 选项（可选） |
| options.model | string | 模型名称（默认：gpt-3.5-turbo） |
| options.verbose | boolean | 是否显示详细信息（默认：false） |

**响应体**

```json
{
  "success": true,
  "data": {
    "results": [
      {
        "orders": "青霉素 80万单位 im bid",
        "conditions": ["细菌感染"],
        "questions": [
          {"category": "过敏史", "text": "患者是否对青霉素过敏？", "priority": "高"}
        ],
        "parsedOrders": [...]
      }
    ]
  }
}
```

**错误响应**

```json
{
  "success": false,
  "error": {
    "message": "缺少 orders 参数",
    "code": "MISSING_ORDERS"
  }
}
```

**HTTP 状态码**

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 500 | 服务器内部错误 |

## 示例

### 输入医嘱
```
青霉素 80万单位 im bid
对乙酰氨基酚 0.5g po tid
```

### 输出问题
```json
{
  "conditions": ["感染", "发热", "疼痛"],
  "questions": [
    {"category": "过敏史", "text": "患者是否对青霉素类抗生素过敏？", "priority": 1},
    {"category": "当前用药", "text": "患者目前正在服用哪些药物？", "priority": 2}
  ]
}
```

## 开发

```bash
# 运行 lint
npm run lint

# 格式化代码
npm run format
```

## 许可证

MIT License

---

## 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！
Wechat:gdgdmp
![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |
