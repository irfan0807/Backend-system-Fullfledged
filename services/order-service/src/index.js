const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const OrderService = require('./services/orderService');
const logger = require('./utils/logger');

const ORDER_PROTO_PATH = path.join(__dirname, '../../../proto/order.proto');
const USER_PROTO_PATH = path.join(__dirname, '../../../proto/user.proto');

// Load protobuf
const orderPackageDefinition = protoLoader.loadSync(ORDER_PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const orderProto = grpc.loadPackageDefinition(orderPackageDefinition).order;

function startServer() {
  const server = new grpc.Server();
  
  server.addService(orderProto.OrderService.service, {
    createOrder: OrderService.createOrder,
    getOrder: OrderService.getOrder,
    updateOrderStatus: OrderService.updateOrderStatus,
    listOrders: OrderService.listOrders,
  });

  const port = process.env.GRPC_PORT || '50052';
  const address = `0.0.0.0:${port}`;

  server.bindAsync(address, grpc.ServerCredentials.createInsecure(), (err, boundPort) => {
    if (err) {
      logger.error('Failed to bind server:', err);
      return;
    }
    
    logger.info(`Order Service gRPC server running at ${address}`);
    server.start();
  });

  process.on('SIGINT', () => {
    logger.info('Received SIGINT, shutting down gracefully');
    server.tryShutdown(() => {
      logger.info('Order Service stopped');
      process.exit(0);
    });
  });
}

startServer();