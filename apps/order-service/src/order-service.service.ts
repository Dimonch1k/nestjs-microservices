import { Inject, Injectable } from '@nestjs/common'
import { ClientProxy } from '@nestjs/microservices'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'

import { RABBITMQ_EVENTS } from '../../../libs/shared/src/events/events.constants'
import { CreateOrderDto } from './dto/create-order.dto'
import { Order, OrderItem } from './entities'

@Injectable()
export class OrderServiceService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    @Inject('RABBITMQ_CLIENT')
    private rabbitMQClient: ClientProxy,
  ) {}

  async createOrder(createOrderDto: CreateOrderDto): Promise<Order> {
    const totalAmount = createOrderDto.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    const order = this.orderRepository.create({
      customerName: createOrderDto.customerName,
      customerEmail: createOrderDto.customerEmail,
      restaurantId: createOrderDto.restaurantId,
      totalAmount,
      status: 'pending',
    });

    const savedOrder = await this.orderRepository.save(order);

    const orderItems = createOrderDto.items.map((item) =>
      this.orderItemRepository.create({
        ...item,
        order: savedOrder,
      }),
    );

    await this.orderItemRepository.save(orderItems);

    const completeOrder = await this.orderRepository.findOne({
      where: { id: savedOrder.id },
      relations: ['items'],
    });

    if (!completeOrder) {
      throw new Error('Failed to create order');
    }

    this.publishOrderEvent(RABBITMQ_EVENTS.ORDER_CREATED, completeOrder);

    return completeOrder;
  }

  async getOrder(id: number): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['items'],
    });

    if (!order) {
      throw new Error('Order not found');
    }

    return order;
  }

  async updateOrderStatus(id: number, status: string): Promise<Order> {
    await this.orderRepository.update(id, { status });
    const order = await this.getOrder(id);

    this.publishOrderEvent(RABBITMQ_EVENTS.ORDER_STATUS_UPDATED, order);

    return order;
  }

  private publishOrderEvent(event: string, order: Order) {
    try {
      this.rabbitMQClient.emit('order_events', {
        orderId: order.id,
        restaurantId: order.restaurantId,
        status: order.status,
        timestamp: new Date(),
        customerEmail: order.customerEmail,
        eventType: event,
      });
    } catch (error) {
      console.warn('Failed to publish event to RabbitMQ:', error.message);
    }
  }
}
