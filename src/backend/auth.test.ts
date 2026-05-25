/**
 * 认证模块单元测试
 */

import {
  createUser,
  findByUsername,
  login,
  logout,
  verifyToken,
  isAdmin,
  getAllUsers,
  deleteUser,
  UserRole,
  initDefaultAdmin,
} from './auth';

describe('Auth Module', () => {
  beforeEach(() => {
    // 重置模块状态
    jest.resetModules();
  });

  describe('createUser', () => {
    it('should create a new user successfully', () => {
      const user = createUser({
        username: 'testuser',
        password: 'password123',
        department: '医保办',
        role: UserRole.USER,
      });

      expect(user).toBeDefined();
      expect(user?.username).toBe('testuser');
      expect(user?.department).toBe('医保办');
      expect(user?.role).toBe(UserRole.USER);
      expect(user?.passwordHash).toBeDefined();
      expect(user?.passwordHash).not.toBe('password123'); // 密码不应明文存储
    });

    it('should create user with default USER role', () => {
      const user = createUser({
        username: 'testuser2',
        password: 'password123',
        department: '医务科',
      });

      expect(user?.role).toBe(UserRole.USER);
    });

    it('should return null if username already exists', () => {
      createUser({
        username: 'duplicate',
        password: 'password123',
        department: '医务科',
      });

      const duplicate = createUser({
        username: 'duplicate',
        password: 'password456',
        department: '医保办',
      });

      expect(duplicate).toBeNull();
    });
  });

  describe('findByUsername', () => {
    it('should find user by username', () => {
      createUser({
        username: 'findme',
        password: 'password123',
        department: '信息科',
      });

      const user = findByUsername('findme');
      expect(user).toBeDefined();
      expect(user?.username).toBe('findme');
    });

    it('should return undefined for non-existent username', () => {
      const user = findByUsername('nonexistent');
      expect(user).toBeUndefined();
    });
  });

  describe('login', () => {
    it('should login successfully with correct credentials', () => {
      createUser({
        username: 'loginuser',
        password: 'correctpassword',
        department: '医务科',
      });

      const response = login({
        username: 'loginuser',
        password: 'correctpassword',
      });

      expect(response.success).toBe(true);
      expect(response.token).toBeDefined();
      expect(response.user?.username).toBe('loginuser');
    });

    it('should fail with wrong password', () => {
      createUser({
        username: 'wrongpass',
        password: 'correctpassword',
        department: '医务科',
      });

      const response = login({
        username: 'wrongpass',
        password: 'wrongpassword',
      });

      expect(response.success).toBe(false);
      expect(response.token).toBeUndefined();
      expect(response.message).toBe('用户名或密码错误');
    });

    it('should fail with non-existent username', () => {
      const response = login({
        username: 'nonexistent',
        password: 'anypassword',
      });

      expect(response.success).toBe(false);
      expect(response.message).toBe('用户名或密码错误');
    });
  });

  describe('logout', () => {
    it('should logout successfully', () => {
      createUser({
        username: 'logoutuser',
        password: 'password123',
        department: '医务科',
      });

      const loginResponse = login({
        username: 'logoutuser',
        password: 'password123',
      });

      expect(loginResponse.token).toBeDefined();

      const logoutResult = logout(loginResponse.token!);
      expect(logoutResult).toBe(true);
    });
  });

  describe('verifyToken', () => {
    it('should verify valid token', () => {
      createUser({
        username: 'verifyuser',
        password: 'password123',
        department: '医务科',
      });

      const loginResponse = login({
        username: 'verifyuser',
        password: 'password123',
      });

      const payload = verifyToken(loginResponse.token!);
      expect(payload).toBeDefined();
      expect(payload?.username).toBe('verifyuser');
    });

    it('should return null for invalid token', () => {
      const payload = verifyToken('invalid-token');
      expect(payload).toBeNull();
    });
  });

  describe('isAdmin', () => {
    it('should return true for admin user', () => {
      createUser({
        username: 'adminuser',
        password: 'password123',
        department: '信息科',
        role: UserRole.ADMIN,
      });

      const loginResponse = login({
        username: 'adminuser',
        password: 'password123',
      });

      expect(isAdmin(loginResponse.token!)).toBe(true);
    });

    it('should return false for regular user', () => {
      createUser({
        username: 'regularuser',
        password: 'password123',
        department: '医务科',
        role: UserRole.USER,
      });

      const loginResponse = login({
        username: 'regularuser',
        password: 'password123',
      });

      expect(isAdmin(loginResponse.token!)).toBe(false);
    });
  });

  describe('getAllUsers', () => {
    it('should return all users without password hash', () => {
      createUser({
        username: 'user1',
        password: 'password123',
        department: '医务科',
      });

      createUser({
        username: 'user2',
        password: 'password456',
        department: '医保办',
      });

      const users = getAllUsers();
      expect(users.length).toBeGreaterThanOrEqual(2);
      users.forEach(user => {
        expect((user as any).passwordHash).toBeUndefined();
      });
    });
  });

  describe('deleteUser', () => {
    it('should delete user successfully', () => {
      const user = createUser({
        username: 'deleteuser',
        password: 'password123',
        department: '医务科',
      });

      expect(findByUsername('deleteuser')).toBeDefined();

      const result = deleteUser(user!.id);
      expect(result).toBe(true);
      expect(findByUsername('deleteuser')).toBeUndefined();
    });
  });

});