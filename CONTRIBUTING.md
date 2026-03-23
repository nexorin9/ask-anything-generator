# 贡献指南

感谢您对本项目的关注和贡献！本项目是一个医嘱-问诊问题生成器，用于自动从医嘱文本生成患者应该被询问的问题清单。

## 开发环境

### 前置要求

- Node.js 18+ 或更高版本
- npm 或 yarn 包管理器
- OpenAI API Key（用于 LLM 功能，可选）

### 安装依赖

```bash
npm install
```

## 代码规范

### JavaScript 风格指南

本项目遵循 **Airbnb JavaScript Style Guide** 的主要原则：

#### 语法格式

- 使用 **2 个空格**进行缩进
- 使用 **单引号**字符串（除非需要在字符串中包含单引号）
- 使用 `const` 声明常量，`let` 声明变量，避免使用 `var`
- 使用 `===` 和 `!==` 进行比较，避免 `==` 和 `!=`
- 函数参数不超过 3 个，超过时使用对象解构
- 使用模板字符串而不是字符串拼接
- 使用解构赋值提取对象和数组的值

#### 命名规范

- **常量**：`UPPER_SNAKE_CASE`（如 `API_KEY`）
- **函数/变量**：`camelCase`（如 `parseOrders`, `drugName`）
- **类/构造函数**：`PascalCase`（如 `OrderParser`）
- **文件名**：`kebab-case`（如 `parse-orders.js`）

#### 注释规范

- 使用中文注释，解释**为什么**而不是**什么**
- 公开的 API 函数必须包含 JSDoc 注释
- 复杂逻辑前添加简要说明
- 移除过时或无用的注释

```javascript
/**
 * 解析医嘱文本
 * @param {string} ordersText - 医嘱文本
 * @returns {Array} 解析后的医嘱列表
 */
export function parseOrders(ordersText) {
  // ...
}
```

#### 模块组织

- 每个模块导出单一职责的函数
- 使用 ES6 模块语法 (`import`/`export`)
- 按功能分组：`analyzer/`、`cli/`、`llm/`、`api/`、`utils/`

## 提交规范

### Commit Message 格式

本项目使用 **Angular Commit Spec** 格式：

```
<type>(<scope>): <subject>
```

#### Type（类型）

- `feat`：新功能
- `fix`：Bug 修复
- `docs`：文档更改
- `style`：代码格式更改（不更改代码逻辑）
- `refactor`：代码重构
- `perf`：性能优化
- `test`：测试相关
- `chore`：构建过程或辅助工具变动

#### Scope（范围）

- `cli`：命令行接口
- `api`：Web API
- `analyzer`：医嘱分析器
- `llm`：LLM 集成
- `docs`：文档
- `config`：配置文件

#### Subject（主题）

- 使用动词原形，不超过 50 字符
- 首字母小写
- 不以句号结尾

#### 示例

```
feat(cli): 添加 batch 命令支持批量医嘱分析
fix(analyzer): 修复药品名称提取重复问题
docs(readme): 补充 API 使用示例
chore(deps): 更新依赖到最新版本
```

#### Body 和 Footer（可选）

```
feat(api): 添加健康检查端点

- 新增 GET /health 端点
- 返回服务状态和版本信息

Closes #123
```

## 工作流程

### 1. Fork 并克隆

```bash
git clone https://github.com/your-username/ask-anything-generator.git
cd ask-anything-generator
```

### 2. 创建分支

```bash
git checkout -b feature/your-feature-name
# 或
git checkout -b fix/your-bug-name
```

### 3. 开发并提交

```bash
# 运行代码检查
npm run lint

# 运行测试（如有）
npm test

# 格式化代码
npm run format

# 提交更改
git add .
git commit -m "feat(cli): 添加新功能"
```

### 4. 推送并创建 PR

```bash
git push origin feature/your-feature-name
```

然后在 GitHub 上创建 Pull Request。

## Pull Request 检查清单

- [ ] 代码通过 `npm run lint`
- [ ] 代码通过 `npm run format`
- [ ] 新增功能有相应测试
- [ ] 代码遵循项目编码规范
- [ ] 文档已更新（如有必要）
- [ ] Commit message 符合规范

## Linting 和 Formatting

```bash
# 检查代码问题
npm run lint

# 自动修复代码问题
npm run lint:fix

# 格式化代码
npm run format

# 格式化检查（CI 用）
npm run format:check
```

## 环境变量

开发时创建 `.env` 文件（已忽略在 `.gitignore` 中）：

```bash
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-4-mini
```

## 测试

```bash
# 运行所有测试
npm test

# 运行特定测试文件
npm test -- test/cli.test.js

# 生成覆盖率报告
npm run test:coverage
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
├── bin/              # 可执行文件
└── test/             # 测试文件
```

## 常见问题

### 如何添加新功能？

1. 先在 Issue 中讨论功能需求
2. 创建分支进行开发
3. 确保代码通过 lint 和测试
4. 提交 Pull Request

### 如何修复 Bug？

1. 在 Issue 中描述问题（或创建新 Issue）
2. 创建分支进行修复
3. 添加测试用例确保 Bug 不再重现
4. 提交 Pull Request

### 如何贡献文档？

直接修改 `README.md`、`CONTRIBUTING.md` 或其他文档文件，提交 PR 即可。

## 许可证

本项目采用 MIT 许可证。贡献者代码默认以 MIT 许可证发布。
