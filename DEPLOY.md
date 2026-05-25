# 飞检备战擂 - 部署指南

本文档介绍如何通过 Docker 部署飞检备战擂项目。

## 前置要求

- Docker 20.10+
- Docker Compose 2.0+
- 至少 1GB 可用内存

## 快速部署

### 1. 克隆项目

```bash
git clone <repository-url>
cd feijian-battle
```

### 2. 配置环境变量（可选）

```bash
cp .env.example .env
# 编辑 .env 填写真实值（如 Webhook URL）
```

### 3. 启动服务

```bash
# 构建并启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f
```

### 4. 访问应用

- 前端：http://localhost
- 后端 API：http://localhost:3001
- 健康检查：http://localhost:3001/api/health

## Docker 架构

```
┌─────────────────────────────────────────────────────────┐
│                    feijian-battle                       │
│                                                         │
│  ┌─────────────┐        ┌──────────────────────────┐  │
│  │   frontend  │        │         backend          │  │
│  │  (nginx)    │        │   (Node.js Express)      │  │
│  │   port:80   │◄──────►│      port:3001           │  │
│  └─────────────┘        └──────────────────────────┘  │
│         │                        │                     │
│         │                        ▼                     │
│         │               ┌────────────────┐             │
│         │               │  backend-data │             │
│         │               │   (volume)    │             │
│         │               └────────────────┘             │
└─────────┴─────────────────────────┴────────────────────┘
```

## 服务说明

### Backend（后端服务）

- **镜像**: 本地构建（backend/Dockerfile）
- **端口**: 3001
- **功能**: REST API、场景生成、计时器、评分引擎、排行榜
- **健康检查**: `GET /api/health`
- **数据持久化**: `backend-data` Docker volume

### Frontend（前端服务）

- **镜像**: 本地构建（frontend/Dockerfile）
- **端口**: 80
- **功能**: React 单页应用，nginx 托管静态文件
- **API 代理**: 所有 `/api/*` 请求转发到 backend:3001
- **健康检查**: `GET /`

## 常用操作

### 查看日志

```bash
# 查看所有服务日志
docker-compose logs -f

# 只看后端日志
docker-compose logs -f backend

# 只看前端日志
docker-compose logs -f frontend
```

### 重启服务

```bash
# 重启所有服务
docker-compose restart

# 重启后端
docker-compose restart backend

# 重启前端
docker-compose restart frontend
```

### 重新构建

```bash
# 重新构建镜像（代码更新后）
docker-compose build --no-cache

# 重新构建并启动
docker-compose up -d --build
```

### 停止服务

```bash
# 停止所有服务（保留数据卷）
docker-compose down

# 停止并删除数据卷（清除所有数据）
docker-compose down -v
```

### 进入容器（调试）

```bash
# 进入后端容器
docker-compose exec backend sh

# 进入前端容器
docker-compose exec frontend sh
```

## 环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| PORT | 后端服务端口 | 3001 |
| HOST | 后端服务地址 | 0.0.0.0 |
| NODE_ENV | 运行环境 | production |
| WECHAT_WEBHOOK_URL | 企业微信 Webhook | - |
| DINGTALK_WEBHOOK_URL | 钉钉 Webhook | - |
| JWT_SECRET | JWT 签名密钥 | - |

## 生产环境注意事项

### 1. 安全建议

- 修改 `.env` 中的默认密钥（JWT_SECRET）
- 配置真实的 Webhook URL（企业微信/钉钉）
- 限制 CORS_ORIGIN 为实际域名
- 使用 Docker 网络隔离

### 2. 数据备份

```bash
# 导出数据卷
docker run --rm -v feijian-battle_backend-data:/data -v $(pwd):/backup alpine tar czf /backup/backup.tar.gz -C /data .

# 导入数据卷
docker run --rm -v feijian-battle_backend-data:/data -v $(pwd):/backup alpine tar xzf /backup/backup.tar.gz -C /data
```

### 3. 性能优化

- 前端 dist 已包含在镜像中，可直接使用 CDN
- 后端无状态，可水平扩展

### 4. SSL/HTTPS

如需 HTTPS，推荐在 nginx 前加一层反向代理（如 Traefik、Caddy）：

```yaml
# docker-compose.yml 中添加
services:
  proxy:
    image: traefik:v2.10
    ports:
      - "443:443"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
      - ./traefik.yml:/etc/traefik/traefik.yml
```

## 故障排查

### 容器无法启动

```bash
# 查看详细错误
docker-compose logs backend
docker-compose logs frontend
```

### 端口冲突

```bash
# 检查端口占用
netstat -anp | grep 3001
netstat -anp | grep 80
```

### 健康检查失败

```bash
# 手动检查健康端点
curl http://localhost:3001/api/health
curl http://localhost/api/health  # 通过 nginx
```

## 手动构建镜像

如需单独构建镜像：

```bash
# 构建后端镜像
docker build -f backend/Dockerfile -t feijian-backend:latest .

# 构建前端镜像
docker build -f frontend/Dockerfile -t feijian-frontend:latest .
```