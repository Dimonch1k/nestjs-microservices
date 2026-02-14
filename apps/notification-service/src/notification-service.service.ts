import { Inject, Injectable, OnModuleInit } from '@nestjs/common'
import { ClientProxy, Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices'
import Redis from 'ioredis'

import { RABBITMQ_EVENTS, REDIS_CHANNELS } from '../../../libs/shared/src/events/events.constants'

@Injectable()
export class NotificationServiceService implements OnModuleInit {
  private redis: Redis;

  constructor(@Inject('RABBITMQ_CLIENT') private rabbitMQClient: ClientProxy) {}

  async onModuleInit() {
    try {
      await this.rabbitMQClient.connect();
      console.log('Notification Service connected to RabbitMQ');
    } catch (error) {
      console.warn('RabbitMQ not available - running in standalone mode:', error.message);
    }

    try {
      this.redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
      console.log('Notification Service connected to Redis');
    } catch (error) {
      console.warn('Redis not available - running in standalone mode:', error.message);
    }
  }

  @EventPattern(RABBITMQ_EVENTS.ORDER_CREATED)
  async handleOrderCreated(@Payload() data: any, @Ctx() context: RmqContext) {
    console.log('Notification Service - Order created:', data);

    const customerNotification = {
      type: 'order_created',
      orderId: data.orderId,
      message: `Your order #${data.orderId} has been received and is being processed.`,
      timestamp: new Date(),
    };

    const restaurantNotification = {
      type: 'new_order',
      orderId: data.orderId,
      restaurantId: data.restaurantId,
      message: `New order #${data.orderId} received.`,
      timestamp: new Date(),
    };

    await this.redis.publish(
      REDIS_CHANNELS.CUSTOMER_NOTIFICATIONS,
      JSON.stringify(customerNotification),
    );

    await this.redis.publish(
      REDIS_CHANNELS.RESTAURANT_NOTIFICATIONS,
      JSON.stringify(restaurantNotification),
    );

    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();
    channel.ack(originalMsg);
  }

  @EventPattern(RABBITMQ_EVENTS.ORDER_STATUS_UPDATED)
  async handleOrderStatusUpdated(@Payload() data: any, @Ctx() context: RmqContext) {
    console.log('Notification Service - Order status updated:', data);

    const customerNotification = {
      type: 'order_status_updated',
      orderId: data.orderId,
      status: data.status,
      message: `Your order #${data.orderId} status is now: ${data.status}`,
      timestamp: new Date(),
    };

    await this.redis.publish(
      REDIS_CHANNELS.CUSTOMER_NOTIFICATIONS,
      JSON.stringify(customerNotification),
    );

    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();
    channel.ack(originalMsg);
  }

  async publishTestNotification(channel: string, message: string) {
    try {
      const notification = {
        type: 'test',
        message,
        timestamp: new Date(),
      };

      if (this.redis) {
        await this.redis.publish(channel, JSON.stringify(notification));
        console.log(`Test notification published to ${channel}:`, notification);
      } else {
        console.warn('Redis not available - cannot publish notification');
      }
    } catch (error) {
      console.error('Failed to publish test notification:', error.message);
      throw error;
    }
  }
}
