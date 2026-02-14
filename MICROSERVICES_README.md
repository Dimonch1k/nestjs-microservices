# Food Delivery Microservices System

A real-world microservices implementation using NestJS, RabbitMQ, Redis, and PostgreSQL.

## Architecture

### Services

1. **Order Service** (Port 3001)
   - Handles order creation and management
   - Database: `food_delivery_orders`
   - Emits events to RabbitMQ

2. **Restaurant Service** (Port 3002)
   - Manages restaurants and menus
   - Database: `food_delivery_restaurants`
   - Listens to order events

3. **Notification Service** (Port 3003)
   - Sends real-time notifications
   - Uses Redis pub/sub
   - Listens to order events

### Technology Stack

- **Framework**: NestJS
- **Message Broker**: RabbitMQ
- **Cache/Real-time**: Redis
- **Databases**: PostgreSQL (one per service)
- **Validation**: class-validator, class-transformer
- **ORM**: TypeORM

## Setup

### Prerequisites

1. PostgreSQL running on localhost:5432
2. RabbitMQ running on localhost:5672
3. Redis running on localhost:6379

### Database Setup

Create the databases:

```sql
CREATE DATABASE food_delivery_orders;
CREATE DATABASE food_delivery_restaurants;
```

### Environment Variables

Each service has its own environment file:

- `.env.order` - Order Service
- `.env.restaurant` - Restaurant Service
- `.env.notification` - Notification Service

## Running the Services

### Start All Services

```bash
npm run start:all
```

### Start Individual Services

```bash
# Order Service
npm run start:dev:order

# Restaurant Service
npm run start:dev:restaurant

# Notification Service
npm run start:dev:notification
```

## API Endpoints

### Order Service (Port 3001)

- `POST /orders` - Create new order
- `GET /orders/:id` - Get order details
- `PATCH /orders/:id/status` - Update order status

#### Create Order Example

```json
POST /orders
{
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "restaurantId": 1,
  "items": [
    {
      "itemName": "Pizza Margherita",
      "quantity": 2,
      "price": 12.99
    }
  ]
}
```

### Restaurant Service (Port 3002)

- `POST /restaurants` - Create restaurant
- `GET /restaurants/:id` - Get restaurant details
- `POST /restaurants/:id/menu-items` - Add menu item
- `GET /restaurants/:id/menu` - Get restaurant menu

#### Create Restaurant Example

```json
POST /restaurants
{
  "name": "Pizza Palace",
  "email": "info@pizzapalace.com"
}
```

### Notification Service (Port 3003)

- `GET /notifications/test` - Test service status
- `POST /notifications/test` - Send test notification

#### Test Notification Example

```json
POST /notifications/test
{
  "channel": "notifications:customer",
  "message": "Test notification"
}
```

## Event Flow

1. **Order Created**:
   - Order Service emits `order.created`
   - Restaurant Service receives and logs
   - Notification Service publishes to Redis

2. **Order Status Updated**:
   - Order Service emits `order.status_updated`
   - Restaurant Service receives and logs
   - Notification Service publishes to Redis

## Redis Channels

- `notifications:customer` - Customer notifications
- `notifications:restaurant` - Restaurant notifications

## Testing the System

1. Start all services
2. Create a restaurant
3. Add menu items
4. Create an order
5. Update order status
6. Check Redis for notifications

## Development Notes

- Each service has its own database
- Services communicate via RabbitMQ events
- Redis is used for real-time notifications
- Shared code is in `libs/shared`
- All services run independently
