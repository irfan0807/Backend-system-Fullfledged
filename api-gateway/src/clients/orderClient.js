const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const logger = require('../utils/logger');

const PROTO_PATH = path.join(__dirname, '../../../proto/order.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const orderProto = grpc.loadPackageDefinition(packageDefinition).order;

class OrderClient {
  static client = null;

  static getClient() {
    if (!this.client) {
      const orderServiceAddress = process.env.ORDER_SERVICE_URL || 'localhost:50052';
      this.client = new orderProto.OrderService(orderServiceAddress, grpc.credentials.createInsecure());
    }
    return this.client;
  }

  static async createOrder(userId, items) {
    return new Promise((resolve, reject) => {
      const client = this.getClient();
      
      client.createOrder({ user_id: userId, items }, (error, response) => {
        if (error) {
          logger.error('Error calling Order Service createOrder:', error);
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  static async getOrder(orderId) {
    return new Promise((resolve, reject) => {
      const client = this.getClient();
      
      client.getOrder({ id: orderId }, (error, response) => {
        if (error) {
          logger.error('Error calling Order Service getOrder:', error);
          reject(error);
        } else if (response.success) {
          resolve(response.order);
        } else {
          resolve(null);
        }
      });
    });
  }

  static async updateOrderStatus(orderId, status) {
    return new Promise((resolve, reject) => {
      const client = this.getClient();
      
      client.updateOrderStatus({ id: orderId, status }, (error, response) => {
        if (error) {
          logger.error('Error calling Order Service updateOrderStatus:', error);
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  static async listOrders(userId, page = 1, limit = 10) {
    return new Promise((resolve, reject) => {
      const client = this.getClient();
      
      const request = { page, limit };
      if (userId) {
        request.user_id = userId;
      }
      
      client.listOrders(request, (error, response) => {
        if (error) {
          logger.error('Error calling Order Service listOrders:', error);
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }
}

module.exports = OrderClient;