const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const UserService = require('./services/userService');
const logger = require('./utils/logger');

const PROTO_PATH = path.join(__dirname, '../../../proto/user.proto');

// Load protobuf
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const userProto = grpc.loadPackageDefinition(packageDefinition).user;

// Create gRPC server
function startServer() {
  const server = new grpc.Server();
  
  // Add service implementation
  server.addService(userProto.UserService.service, {
    createUser: UserService.createUser,
    getUser: UserService.getUser,
    updateUser: UserService.updateUser,
    deleteUser: UserService.deleteUser,
    listUsers: UserService.listUsers,
  });

  const port = process.env.GRPC_PORT || '50051';
  const address = `0.0.0.0:${port}`;

  server.bindAsync(address, grpc.ServerCredentials.createInsecure(), (err, boundPort) => {
    if (err) {
      logger.error('Failed to bind server:', err);
      return;
    }
    
    logger.info(`User Service gRPC server running at ${address}`);
    server.start();
  });

  // Graceful shutdown
  process.on('SIGINT', () => {
    logger.info('Received SIGINT, shutting down gracefully');
    server.tryShutdown(() => {
      logger.info('User Service stopped');
      process.exit(0);
    });
  });
}

startServer();