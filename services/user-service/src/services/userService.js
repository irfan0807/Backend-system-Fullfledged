const { v4: uuidv4 } = require('uuid');
const redisClient = require('../config/redis');
const pubSub = require('../utils/pubSub');
const logger = require('../utils/logger');

class UserService {
  static users = new Map(); // In-memory storage for demo

  static async createUser(call, callback) {
    try {
      const { name, email, phone } = call.request;
      
      // Validate input
      if (!name || !email) {
        return callback(null, {
          user: null,
          success: false,
          message: 'Name and email are required'
        });
      }

      // Check if user already exists
      const existingUser = await this.findUserByEmail(email);
      if (existingUser) {
        return callback(null, {
          user: null,
          success: false,
          message: 'User with this email already exists'
        });
      }

      const user = {
        id: uuidv4(),
        name,
        email,
        phone: phone || '',
        created_at: Date.now(),
        updated_at: Date.now()
      };

      // Store in memory and cache
      this.users.set(user.id, user);
      await redisClient.setex(`user:${user.id}`, 3600, JSON.stringify(user));

      // Publish user creation event
      await pubSub.publishUserEvent('user.created', user);

      logger.info(`User created: ${user.id}`);

      callback(null, {
        user,
        success: true,
        message: 'User created successfully'
      });

    } catch (error) {
      logger.error('Error creating user:', error);
      callback(null, {
        user: null,
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async getUser(call, callback) {
    try {
      const { id } = call.request;

      if (!id) {
        return callback(null, {
          user: null,
          success: false,
          message: 'User ID is required'
        });
      }

      // Try cache first
      let user = await redisClient.get(`user:${id}`);
      if (user) {
        user = JSON.parse(user);
        logger.info(`User retrieved from cache: ${id}`);
      } else {
        // Fallback to memory store
        user = this.users.get(id);
        if (user) {
          // Cache for future requests
          await redisClient.setex(`user:${id}`, 3600, JSON.stringify(user));
        }
      }

      if (!user) {
        return callback(null, {
          user: null,
          success: false,
          message: 'User not found'
        });
      }

      callback(null, {
        user,
        success: true,
        message: 'User retrieved successfully'
      });

    } catch (error) {
      logger.error('Error getting user:', error);
      callback(null, {
        user: null,
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async updateUser(call, callback) {
    try {
      const { id, name, email, phone } = call.request;

      if (!id) {
        return callback(null, {
          user: null,
          success: false,
          message: 'User ID is required'
        });
      }

      let user = this.users.get(id);
      if (!user) {
        return callback(null, {
          user: null,
          success: false,
          message: 'User not found'
        });
      }

      // Update fields
      if (name) user.name = name;
      if (email) user.email = email;
      if (phone !== undefined) user.phone = phone;
      user.updated_at = Date.now();

      // Update storage and cache
      this.users.set(id, user);
      await redisClient.setex(`user:${id}`, 3600, JSON.stringify(user));

      // Publish user update event
      await pubSub.publishUserEvent('user.updated', user);

      logger.info(`User updated: ${id}`);

      callback(null, {
        user,
        success: true,
        message: 'User updated successfully'
      });

    } catch (error) {
      logger.error('Error updating user:', error);
      callback(null, {
        user: null,
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async deleteUser(call, callback) {
    try {
      const { id } = call.request;

      if (!id) {
        return callback(null, {
          success: false,
          message: 'User ID is required'
        });
      }

      const user = this.users.get(id);
      if (!user) {
        return callback(null, {
          success: false,
          message: 'User not found'
        });
      }

      // Delete from storage and cache
      this.users.delete(id);
      await redisClient.del(`user:${id}`);

      // Publish user deletion event
      await pubSub.publishUserEvent('user.deleted', { id, email: user.email });

      logger.info(`User deleted: ${id}`);

      callback(null, {
        success: true,
        message: 'User deleted successfully'
      });

    } catch (error) {
      logger.error('Error deleting user:', error);
      callback(null, {
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async listUsers(call, callback) {
    try {
      const { page = 1, limit = 10 } = call.request;
      
      const users = Array.from(this.users.values());
      const total = users.length;
      const startIndex = (page - 1) * limit;
      const paginatedUsers = users.slice(startIndex, startIndex + limit);

      callback(null, {
        users: paginatedUsers,
        total,
        page,
        limit
      });

    } catch (error) {
      logger.error('Error listing users:', error);
      callback(null, {
        users: [],
        total: 0,
        page: 1,
        limit: 10
      });
    }
  }

  static async findUserByEmail(email) {
    for (const user of this.users.values()) {
      if (user.email === email) {
        return user;
      }
    }
    return null;
  }
}

module.exports = UserService;