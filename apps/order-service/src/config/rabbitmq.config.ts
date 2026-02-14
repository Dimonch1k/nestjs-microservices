import { Transport } from '@nestjs/microservices'

export const rabbitMQConfig = {
  transport: Transport.RMQ,
  options: {
    urls: ['amqp://localhost:5672'],
    queue: 'order_events',
    queueOptions: {
      durable: true,
    },
    exchange: 'food_delivery',
    routingKey: 'order.created',
  },
};
