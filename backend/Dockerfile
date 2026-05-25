# =============================================================================
# 飞检备战擂 - 后端 Dockerfile
# Node.js 18 Alpine
# =============================================================================

# 阶段1: 构建阶段
FROM node:18-alpine AS builder

WORKDIR /app

# 复制 package 文件
COPY package*.json ./

# 安装依赖（包括 devDependencies 用于构建）
RUN npm ci

# 复制源代码
COPY tsconfig.json ./
COPY src/ ./src/

# 构建 TypeScript
RUN npm run build

# =============================================================================
# 阶段2: 运行阶段
# =============================================================================
FROM node:18-alpine AS runner

WORKDIR /app

# 创建非 root 用户以提高安全性
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# 复制构建产物
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./

# 安装生产依赖
RUN npm ci --omit=dev && chown -R nodejs:nodejs /app

# 复制源代码（用于 CLI 模式）
COPY --from=builder --chown=nodejs:nodejs /app/src ./src

# 设置环境变量
ENV NODE_ENV=production
ENV PORT=3001
ENV HOST=0.0.0.0

# 切换到非 root 用户
USER nodejs

# 暴露端口
EXPOSE 3001

# 健康检查
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:3001/api/health || exit 1

# 启动命令
CMD ["node", "dist/backend/app.js"]