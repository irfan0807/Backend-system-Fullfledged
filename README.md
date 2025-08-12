# Microservices Backend System

A comprehensive, production-ready microservices backend demonstrating modern distributed system architecture with Kafka, RabbitMQ, gRPC, Redis, and inter-service communication patterns.

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   API Gateway   │    │   User Service   │    │  Order Service  │
│   (REST API)    │◄──►│    (gRPC)        │◄──►│    (gRPC)       │
│   Port: 3000    │    │   Port: 50051    │    │   Port: 50052   │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                        │                        │
         ▼                        ▼                        ▼
┌─────────────────────────────────────────────────────────────────┐
│                           Redis Cache                           │
│                         Port: 6379                             │
└─────────────────────────────────────────────────────────────────┘
         │                        │                        │
         ▼                        ▼                        ▼
┌─────────────────┐    ┌──────────────────────────────────────────┐
│    RabbitMQ     │    │                Kafka                     │
│  (Notifications)│    │              (Analytics)                 │
│   Port: 5672    │    │               Port: 9092                 │
└─────────────────┘    └──────────────────────────────────────────┘
         │                                     │
         ▼                                     ▼
┌─────────────────┐                ┌─────────────────┐
│  Notification   │                │   Analytics     │
│    Service      │                │    Service      │
│  (RabbitMQ      │                │  (Kafka         │
│   Consumer)     │                │   Consumer)     │
└─────────────────┘                └─────────────────┘
```

## 🚀 Services

### 1. User Service (gRPC - Port 50051)
- **Technology**: Node.js, gRPC, Redis
- **Responsibilities**: User CRUD operations, caching with Redis
- **Features**:
  - User creation, retrieval, updating, deletion
  - Redis caching for improved performance
  - Event publishing to Kafka and RabbitMQ
  - Comprehensive input validation

### 2. Order Service (gRPC - Port 50052)
- **Technology**: Node.js, gRPC
- **Responsibilities**: Order management and status tracking
- **Features**:
  - Order creation and management
  - Status updates with event tracking
  - gRPC communication with User Service for validation
  - Event publishing for analytics and notifications

### 3. API Gateway (REST - Port 3000)
- **Technology**: Express.js, gRPC clients
- **Responsibilities**: REST API orchestration and routing
- **Features**:
  - RESTful endpoints for all services
  - Rate limiting and security middleware
  - Health checks and monitoring
  - Request/response transformation
  - Analytics dashboard data aggregation

### 4. Notification Service
- **Technology**: Node.js, RabbitMQ
- **Responsibilities**: Real-time notification processing
- **Features**:
  - RabbitMQ message consumption
  - Welcome emails for new users
  - Order confirmation notifications
  - Status update notifications
  - Extensible notification handlers

### 5. Analytics Service
- **Technology**: Node.js, Kafka
- **Responsibilities**: Real-time data processing and analytics
- **Features**:
  - Kafka stream processing
  - User and order analytics
  - Real-time metrics calculation
  - Event aggregation and reporting

## 📊 Message Brokers

### Kafka (Port 9092)
- **Purpose**: High-throughput event streaming for analytics
- **Topics**: 
  - `user-events`: User lifecycle events
  - `order-events`: Order operations and status changes
- **Use Cases**: Analytics, audit logs, data warehousing

### RabbitMQ (Port 5672, Management: 15672)
- **Purpose**: Reliable message queuing for notifications
- **Exchanges**: `notifications` (topic exchange)
- **Queues**: 
  - `user_notifications`: User-related notifications
  - `order_notifications`: Order-related notifications
- **Use Cases**: Email notifications, SMS alerts, push notifications

### Redis (Port 6379)
- **Purpose**: High-performance caching and session storage
- **Use Cases**: User data caching, session management, rate limiting

## 🛠️ Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- Git

### 1. Start Infrastructure
```bash
# Start all infrastructure services (Kafka, RabbitMQ, Redis)
npm run docker:up

# Wait for services to be ready (check logs)
npm run docker:logs
```

### 2. Install Dependencies
```bash
# Install all service dependencies
npm run install:all
```

### 3. Start All Services
```bash
# Start all microservices in development mode
npm run dev
```

### 4. Verify Installation
```bash
# Check API Gateway health
curl http://localhost:3000/health

# Check service endpoints
curl http://localhost:3000/api/users
curl http://localhost:3000/api/orders
curl http://localhost:3000/api/analytics
```

## 🧪 Testing the System

### Create a User
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890"
  }'
```

### Create an Order
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "USER_ID_FROM_PREVIOUS_STEP",
    "items": [
      {
        "product_id": "prod-001",
        "name": "Laptop",
        "price": 999.99,
        "quantity": 1
      }
    ]
  }'
```

### Update Order Status
```bash
curl -X PATCH http://localhost:3000/api/orders/ORDER_ID/status \
  -H "Content-Type: application/json" \
  -d '{"status": "SHIPPED"}'
```

### View Analytics
```bash
curl http://localhost:3000/api/analytics
```

## 📱 Management UIs

- **RabbitMQ Management**: http://localhost:15672 (admin/admin)
- **Kafka UI**: http://localhost:8080
- **API Documentation**: http://localhost:3000

## 🏃‍♂️ Individual Service Commands

```bash
# Start individual services
npm run dev:user        # User Service
npm run dev:order       # Order Service  
npm run dev:notification # Notification Service
npm run dev:analytics   # Analytics Service
npm run dev:gateway     # API Gateway

# Infrastructure
npm run docker:up       # Start all infrastructure
npm run docker:down     # Stop all infrastructure
npm run docker:logs     # View infrastructure logs
```

## 🔍 Monitoring & Observability

### Health Checks
- **Basic Health**: `GET /health`
- **Detailed Health**: `GET /health/detailed`
- **Service Status**: Individual service health with response times

### Logging
- Structured JSON logging with Winston
- Request/response logging with Morgan
- Service-specific log levels
- Centralized error handling

### Metrics
- Real-time analytics via `/api/analytics`
- System resource monitoring
- Service performance metrics
- Message queue statistics

## 🛡️ Security Features

- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS**: Cross-origin resource sharing enabled
- **Helmet**: Security headers middleware
- **Input Validation**: Request payload validation
- **Error Handling**: Secure error responses

## 🔧 Environment Configuration

Key environment variables:
```bash
# API Gateway
PORT=3000
LOG_LEVEL=info

# Services
USER_SERVICE_URL=localhost:50051
ORDER_SERVICE_URL=localhost:50052

# Infrastructure
REDIS_HOST=localhost
REDIS_PORT=6379
KAFKA_BROKER=localhost:9092
RABBITMQ_URL=amqp://admin:admin@localhost:5672
```

## 📈 Performance Considerations

- **gRPC**: High-performance inter-service communication
- **Redis Caching**: Sub-millisecond data access
- **Connection Pooling**: Efficient resource utilization
- **Async Processing**: Non-blocking message handling
- **Graceful Shutdown**: Proper cleanup on service termination

## 🚀 Production Deployment

For production deployment:

1. **Container Orchestration**: Use Kubernetes or Docker Swarm
2. **Load Balancing**: Deploy multiple API Gateway instances
3. **Database**: Replace in-memory storage with PostgreSQL/MongoDB
4. **Monitoring**: Add Prometheus, Grafana, ELK stack
5. **Security**: Implement JWT authentication, API keys
6. **CI/CD**: Set up automated testing and deployment pipelines

## 📚 Technology Stack

- **Runtime**: Node.js 18+
- **Inter-service Communication**: gRPC
- **API Layer**: Express.js
- **Message Queues**: Apache Kafka, RabbitMQ
- **Caching**: Redis
- **Logging**: Winston
- **Security**: Helmet, CORS, Rate Limiting
- **Infrastructure**: Docker, Docker Compose

This microservices architecture demonstrates enterprise-grade patterns for building scalable, maintainable distributed systems with proper separation of concerns, event-driven communication, and comprehensive observability.