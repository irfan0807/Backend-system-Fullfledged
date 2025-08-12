const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const logger = require('../utils/logger');

const PROTO_PATH = path.join(__dirname, '../../../proto/user.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const userProto = grpc.loadPackageDefinition(packageDefinition).user;

class UserClient {
  static client = null;

  static getClient() {
    if (!this.client) {
      const userServiceAddress = process.env.USER_SERVICE_URL || 'localhost:50051';
      this.client = new userProto.UserService(userServiceAddress, grpc.credentials.createInsecure());
    }
    return this.client;
  }

  static async createUser(name, email, phone) {
    return new Promise((resolve, reject) => {
      const client = this.getClient();
      
      client.createUser({ name, email, phone }, (error, response) => {
        if (error) {
          logger.error('Error calling User Service createUser:', error);
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  static async getUser(userId) {
    return new Promise((resolve, reject) => {
      const client = this.getClient();
      
      client.getUser({ id: userId }, (error, response) => {
        if (error) {
          logger.error('Error calling User Service getUser:', error);
          reject(error);
        } else if (response.success) {
          resolve(response.user);
        } else {
          resolve(null);
        }
      });
    });
  }

  static async updateUser(userId, name, email, phone) {
    return new Promise((resolve, reject) => {
      const client = this.getClient();
      
      client.updateUser({ id: userId, name, email, phone }, (error, response) => {
        if (error) {
          logger.error('Error calling User Service updateUser:', error);
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  static async deleteUser(userId) {
    return new Promise((resolve, reject) => {
      const client = this.getClient();
      
      client.deleteUser({ id: userId }, (error, response) => {
        if (error) {
          logger.error('Error calling User Service deleteUser:', error);
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  static async listUsers(page = 1, limit = 10) {
    return new Promise((resolve, reject) => {
      const client = this.getClient();
      
      client.listUsers({ page, limit }, (error, response) => {
        if (error) {
          logger.error('Error calling User Service listUsers:', error);
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }
}

module.exports = UserClient;