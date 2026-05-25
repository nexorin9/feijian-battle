# 飞检备战擂 - 开发规范

感谢您对本项目的贡献！本文档介绍开发规范和流程。

## 技术栈

- **后端**: TypeScript / Node.js + Express
- **前端**: React 19 + TypeScript + Vite
- **测试**: Jest + React Testing Library
- **容器**: Docker + Docker Compose

## 开发环境搭建

### 前置要求

- Node.js 18+
- npm 9+
- Docker（可选，用于容器化开发）

### 本地开发

```bash
# 克隆项目
git clone <repository-url>
cd feijian-battle

# 安装后端依赖
npm install

# 安装前端依赖
cd frontend && npm install && cd ..

# 启动后端开发服务器（热重载）
npm run dev

# 在另一个终端启动前端
cd frontend && npm run dev
```

### 使用 Docker 本地开发

```bash
# 启动所有服务（开发模式）
docker-compose up -d

# 查看日志
docker-compose logs -f
```

## 代码规范

### TypeScript

- 使用严格模式（strict: true）
- 避免使用 `any` 类型，尽量使用具体类型
- 导出接口以 I 开头（如 `IUser`）
- 枚举使用 PascalCase（如 `Difficulty`）

### 文件命名

- TypeScript 文件: `camelCase.ts`
- React 组件: `PascalCase.tsx`
- 样式文件: `kebab-case.css`
- 测试文件: `*.test.ts` 或 `*.test.tsx`

### 代码风格

- 使用 2 空格缩进
- 语句末尾使用分号
- 对象属性在行尾逗号（trailing comma）
- 箭头函数单参数省略括号

### 分支命名

```
feature/功能描述
bugfix/问题描述
docs/文档更新
hotfix/紧急修复
```

### Commit 规范

```
<type>: <subject>

<body>

<footer>
```

**Type**:
- feat: 新功能
- fix: 修复 bug
- docs: 文档更新
- style: 代码格式（不影响功能）
- refactor: 重构
- test: 测试
- chore: 构建/工具变更

**示例**:
```
feat: 添加企业微信推送功能

- 实现 sendWechatWorkNotification 函数
- 添加 Webhook URL 验证
- 更新 POST /api/notify/report 端点

Closes #123
```

## 测试规范

### 单元测试

```bash
# 运行所有测试
npm test

# 运行测试并显示覆盖率
npm test -- --coverage

# 运行指定测试文件
npm test -- scenario-engine.test.ts
```

### 测试覆盖率要求

| 模块 | 最低覆盖率 |
|------|-----------|
| scenario-engine.ts | 80% |
| scoring-engine.ts | 80% |
| timer.ts | 80% |
| game-state.ts | 80% |
| deficiency-report.ts | 80% |
| leaderboard.ts | 80% |

### 编写测试

```typescript
// 后端测试示例
describe('scoring-engine', () => {
  describe('calculateScore', () => {
    it('应返回满分当所有准备项已完成', () => {
      const preparations = createAllCompletedPreparations();
      const result = calculateScore(preparations, rules, 10, 30);
      expect(result.totalScore).toBe(100);
    });
  });
});

// 前端测试示例
describe('TimerDisplay', () => {
  it('应正确显示格式化时间', () => {
    render(<TimerDisplay remainingSeconds={125} totalSeconds={300} />);
    expect(screen.getByText('02:05')).toBeInTheDocument();
  });
});
```

## 项目结构

```
feijian-battle/
├── backend/               # 后端 Dockerfile
├── frontend/              # 前端代码
│   ├── src/
│   │   ├── components/    # React 组件
│   │   ├── pages/        # 页面组件
│   │   ├── hooks/        # 自定义 Hooks
│   │   ├── services/     # API 服务层
│   │   ├── types.ts      # 前端类型定义
│   │   ├── theme.ts      # 主题配置
│   │   ├── App.tsx       # 应用入口
│   │   └── main.tsx      # React 入口
│   ├── Dockerfile        # 前端 Dockerfile
│   └── nginx.conf        # Nginx 配置
├── src/                  # 后端源码
│   ├── backend/          # 后端业务逻辑
│   └── shared/           # 共享类型和规则库
├── docker-compose.yml     # Docker Compose 配置
├── .env.example          # 环境变量示例
└── README.md             # 项目说明
```

## API 设计

### RESTful 规范

- 使用名词复数（`/api/scenarios` 而非 `/api/scenario`）
- 使用 HTTP 方法（GET/POST/PUT/DELETE）
- 返回统一格式的 JSON 响应

### 响应格式

```json
{
  "success": true,
  "data": { ... },
  "error": null
}
```

### 错误处理

```json
{
  "success": false,
  "error": "错误描述",
  "message": "详细错误信息"
}
```

## 文档规范

### README.md

每个功能模块应包含：
- 功能说明
- 使用方法
- 示例代码
- 注意事项

### 代码注释

- 公开 API 添加 JSDoc 注释
- 复杂逻辑添加行内注释说明
- 禁用过时代码用 `// TODO: remove` 标记

## 发布流程

### 版本号

使用语义化版本（SemVer）:
```
major.minor.patch
```

- major: 不兼容的 API 变更
- minor: 向后兼容的功能新增
- patch: 向后兼容的 bug 修复

### 发布检查清单

- [ ] 所有测试通过
- [ ] 代码覆盖率达标
- [ ] 构建成功
- [ ] 文档已更新
- [ ] CHANGELOG.md 已更新

## 联系方式

- Issue: https://github.com/<user>/feijian-battle/issues
- Email: < maintainer@example.com >