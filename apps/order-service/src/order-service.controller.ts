import { Body, Controller, Get, HttpException, HttpStatus, Param, Patch, Post } from '@nestjs/common'
import { CreateOrderDto } from './dto/create-order.dto'
import { Order } from './entities/order.entity'
import { OrderServiceService } from './order-service.service'

@Controller('orders')
export class OrderServiceController {
  constructor(private readonly orderServiceService: OrderServiceService) {}

  @Post()
  async createOrder(@Body() createOrderDto: CreateOrderDto): Promise<Order> {
    try {
      return await this.orderServiceService.createOrder(createOrderDto);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get(':id')
  async getOrder(@Param('id') id: string): Promise<Order> {
    const orderId = parseInt(id);
    if (isNaN(orderId)) {
      throw new HttpException('Invalid order ID', HttpStatus.BAD_REQUEST);
    }

    const order = await this.orderServiceService.getOrder(orderId);
    if (!order) {
      throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
    }

    return order;
  }

  @Patch(':id/status')
  async updateOrderStatus(
    @Param('id') id: string,
    @Body('status') status: string,
  ): Promise<Order> {
    const orderId = parseInt(id);
    if (isNaN(orderId)) {
      throw new HttpException('Invalid order ID', HttpStatus.BAD_REQUEST);
    }

    const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      throw new HttpException('Invalid status', HttpStatus.BAD_REQUEST);
    }

    try {
      return await this.orderServiceService.updateOrderStatus(orderId, status);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
