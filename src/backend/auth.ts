/**
 * 用户认证和权限管理
 * 实现 JWT 认证机制、用户登录/登出、科室绑定、权限校验
 */

import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

// ============ 类型定义 ============

/** 用户角色 */
export enum UserRole {
  /** 普通用户 */
  USER = 'user',
  /** 管理员 */
  ADMIN = 'admin',
}

/** 用户信息 */
export interface User {
  /** 用户ID */
  id: string;
  /** 用户名 */
  username: string;
  /** 密码哈希 */
  passwordHash: string;
  /** 所属科室 */
  department: string;
  /** 角色 */
  role: UserRole;
  /** 创建时间 */
  createdAt: Date;
  /** 最后登录时间 */
  lastLoginAt?: Date;
}

/** 用户登录请求 */
export interface LoginRequest {
  username: string;
  password: string;
}

/** 用户注册请求 */
export interface RegisterRequest {
  username: string;
  password: string;
  department: string;
  role?: UserRole;
}

/** JWT Payload */
export interface JwtPayload {
  userId: string;
  username: string;
  department: string;
  role: UserRole;
}

/** 登录响应 */
export interface AuthResponse {
  success: boolean;
  token?: string;
  user?: {
    id: string;
    username: string;
    department: string;
    role: UserRole;
  };
  message?: string;
}

// ============ 内存存储 ============

interface UserStore {
  users: Map<string, User>;
  sessions: Map<string, string>; // token -> userId
}

const userStore: UserStore = {
  users: new Map(),
  sessions: new Map(),
};

// ============ 密钥配置 ============

const JWT_SECRET = process.env.JWT_SECRET || 'feijian-battle-secret-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

// ============ 密码工具 ============

/**
 * 简单的密码哈希（生产环境应使用 bcrypt）
 * 注意：这是一个简化实现，仅用于演示目的
 */
function hashPassword(password: string): string {
  // 简化实现：实际生产环境应使用 bcrypt 或 argon2
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return 'hash_' + Math.abs(hash).toString(16) + '_' + password.length;
}

/**
 * 验证密码
 */
function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

// ============ 用户管理函数 ============

/**
 * 创建用户
 */
export function createUser(request: RegisterRequest): User | null {
  const { username, password, department, role = UserRole.USER } = request;

  // 检查用户名是否已存在
  if (Array.from(userStore.users.values()).some(u => u.username === username)) {
    return null;
  }

  const user: User = {
    id: uuidv4(),
    username,
    passwordHash: hashPassword(password),
    department,
    role,
    createdAt: new Date(),
  };

  userStore.users.set(user.id, user);
  return user;
}

/**
 * 根据用户名查找用户
 */
export function findByUsername(username: string): User | undefined {
  return Array.from(userStore.users.values()).find(u => u.username === username);
}

/**
 * 根据用户ID查找用户
 */
export function findByUserId(userId: string): User | undefined {
  return userStore.users.get(userId);
}

/**
 * 用户登录
 */
export function login(request: LoginRequest): AuthResponse {
  const { username, password } = request;

  const user = findByUsername(username);
  if (!user) {
    return { success: false, message: '用户名或密码错误' };
  }

  if (!verifyPassword(password, user.passwordHash)) {
    return { success: false, message: '用户名或密码错误' };
  }

  // 更新最后登录时间
  user.lastLoginAt = new Date();

  // 生成 JWT
  const payload: JwtPayload = {
    userId: user.id,
    username: user.username,
    department: user.department,
    role: user.role,
  };

  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });

  // 存储会话
  userStore.sessions.set(token, user.id);

  return {
    success: true,
    token,
    user: {
      id: user.id,
      username: user.username,
      department: user.department,
      role: user.role,
    },
  };
}

/**
 * 用户登出
 */
export function logout(token: string): boolean {
  return userStore.sessions.delete(token);
}

/**
 * 验证 JWT token
 */
export function verifyToken(token: string): JwtPayload | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;
    return payload;
  } catch {
    return null;
  }
}

/**
 * 获取当前用户信息（从 token）
 */
export function getCurrentUser(token: string): User | null {
  const payload = verifyToken(token);
  if (!payload) {
    return null;
  }
  return findByUserId(payload.userId) ?? null;
}

/**
 * 检查用户是否为管理员
 */
export function isAdmin(token: string): boolean {
  const payload = verifyToken(token);
  return payload?.role === UserRole.ADMIN;
}

/**
 * 更新用户科室
 */
export function updateUserDepartment(userId: string, department: string): User | null {
  const user = userStore.users.get(userId);
  if (!user) {
    return null;
  }
  user.department = department;
  return user;
}

/**
 * 更新用户角色
 */
export function updateUserRole(userId: string, role: UserRole): User | null {
  const user = userStore.users.get(userId);
  if (!user) {
    return null;
  }
  user.role = role;
  return user;
}

/**
 * 获取所有用户（仅管理员）
 */
export function getAllUsers(): Omit<User, 'passwordHash'>[] {
  return Array.from(userStore.users.values()).map(u => {
    const { passwordHash, ...rest } = u;
    return rest;
  });
}

/**
 * 删除用户
 */
export function deleteUser(userId: string): boolean {
  return userStore.users.delete(userId);
}

/**
 * 获取用户列表（分页）
 */
export function getUsers(page: number = 1, limit: number = 20): {
  users: Omit<User, 'passwordHash'>[];
  total: number;
  page: number;
  limit: number;
} {
  const allUsers = Array.from(userStore.users.values()).map(u => {
    const { passwordHash, ...rest } = u;
    return rest;
  });

  const total = allUsers.length;
  const start = (page - 1) * limit;
  const users = allUsers.slice(start, start + limit);

  return { users, total, page, limit };
}

// ============ 认证中间件 ============

/**
 * Express 认证中间件
 * 验证请求头中的 JWT token
 */
export function authMiddleware(
  req: { headers: { authorization?: string } },
  res: { status: (code: number) => { json: (data: { success: boolean; error: string }) => void } },
  next: () => void
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ success: false, error: '未提供认证令牌' });
    return;
  }

  const token = authHeader.substring(7);
  const payload = verifyToken(token);

  if (!payload) {
    res.status(401).json({ success: false, error: '无效或已过期的认证令牌' });
    return;
  }

  // 将用户信息附加到请求对象（供路由使用）
  (req as any).user = payload;
  next();
}

/**
 * Express 管理员权限中间件
 * 需要先使用 authMiddleware
 */
export function adminMiddleware(
  req: { headers: { authorization?: string } },
  res: { status: (code: number) => { json: (data: { success: boolean; error: string }) => void } },
  next: () => void
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ success: false, error: '未提供认证令牌' });
    return;
  }

  const token = authHeader.substring(7);
  const payload = verifyToken(token);

  if (!payload) {
    res.status(401).json({ success: false, error: '无效或已过期的认证令牌' });
    return;
  }

  if (payload.role !== UserRole.ADMIN) {
    res.status(403).json({ success: false, error: '需要管理员权限' });
    return;
  }

  (req as any).user = payload;
  next();
}

// ============ 初始化默认管理员 ============

let defaultAdminCreated = false;

export function initDefaultAdmin(): void {
  if (defaultAdminCreated) {
    return;
  }

  // 如果没有用户，创建一个默认管理员
  if (userStore.users.size === 0) {
    createUser({
      username: 'admin',
      password: 'admin123',
      department: '信息科',
      role: UserRole.ADMIN,
    });
    defaultAdminCreated = true;
    console.log('默认管理员已创建: admin / admin123');
  }
}

// ============ 导出结束 ============