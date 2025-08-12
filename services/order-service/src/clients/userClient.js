const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const logger = require('../utils/logger');

const PROTO_PATH = path.join(__dirname, '../../../../proto/user.proto');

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

  static async getUser(userId) {
    return new Promise((resolve, reject) => {
      const client = this.getClient();
      
      client.getUser({ id: userId }, (error, response) => {
        if (error) {
          logger.error('Error calling User Service:', error);
          resolve(null);
        } else if (response.success) {
          resolve(response.user);
        } else {
          resolve(null);
        }
      });
    });
  }
}

module.exports = UserClient;