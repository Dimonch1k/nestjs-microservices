import { Inject, Injectable, OnModuleInit } from '@nestjs/common'
import { ClientProxy, Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'

import { RABBITMQ_EVENTS } from '../../../libs/shared/src/events/events.constants'
import { MenuItem, Restaurant } from './entities'

@Injectable()
export class RestaurantServiceService implements OnModuleInit {
  constructor(
    @InjectRepository(Restaurant)
    private restaurantRepository: Repository<Restaurant>,
    @InjectRepository(MenuItem)
    private menuItemRepository: Repository<MenuItem>,
    @Inject('RABBITMQ_CLIENT')
    private rabbitMQClient: ClientProxy,
  ) {}

  async onModuleInit() {
    try {
      await this.rabbitMQClient.connect();
      console.log('Restaurant Service connected to RabbitMQ');
    } catch (error) {
      console.warn('RabbitMQ not available - running in standalone mode:', error.message);
    }
  }

  async createRestaurant(name: string, email: string): Promise<Restaurant> {
    const restaurant = this.restaurantRepository.create({
      name,
      email,
    });

    return this.restaurantRepository.save(restaurant);
  }

  async getRestaurant(id: number): Promise<Restaurant> {
    const restaurant = await this.restaurantRepository.findOne({
      where: { id },
      relations: ['menuItems'],
    });

    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    return restaurant;
  }

  async addMenuItem(restaurantId: number, name: string, price: number): Promise<MenuItem> {
    const restaurant = await this.getRestaurant(restaurantId);
    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    const menuItem = this.menuItemRepository.create({
      name,
      price,
      restaurant,
    });

    return this.menuItemRepository.save(menuItem);
  }

  async getRestaurantMenu(restaurantId: number): Promise<Restaurant> {
    const restaurant = await this.restaurantRepository.findOne({
      where: { id: restaurantId },
      relations: ['menuItems'],
    });

    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    return restaurant;
  }

  @EventPattern(RABBITMQ_EVENTS.ORDER_CREATED)
  async handleOrderCreated(@Payload() data: any, @Ctx() context: RmqContext) {
    console.log('Restaurant Service - Order created:', data);

    const restaurant = await this.getRestaurant(data.restaurantId);
    if (restaurant) {
      console.log(`New order for ${restaurant.name}: Order #${data.orderId}`);
    }

    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();
    channel.ack(originalMsg);
  }

  @EventPattern(RABBITMQ_EVENTS.ORDER_STATUS_UPDATED)
  async handleOrderStatusUpdated(@Payload() data: any, @Ctx() context: RmqContext) {
    console.log('Restaurant Service - Order status updated:', data);

    const restaurant = await this.getRestaurant(data.restaurantId);
    if (restaurant) {
      console.log(`Order #${data.orderId} status updated to: ${data.status} for ${restaurant.name}`);
    }

    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();
    channel.ack(originalMsg);
  }
}
