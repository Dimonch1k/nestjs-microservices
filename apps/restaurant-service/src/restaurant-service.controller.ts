import { Body, Controller, Get, HttpException, HttpStatus, Param, Post } from '@nestjs/common'

import { MenuItem, Restaurant } from './entities'
import { RestaurantServiceService } from './restaurant-service.service'

@Controller('restaurants')
export class RestaurantServiceController {
  constructor(private readonly restaurantServiceService: RestaurantServiceService) {}

  @Post()
  async createRestaurant(@Body('name') name: string, @Body('email') email: string): Promise<Restaurant> {
    try {
      return await this.restaurantServiceService.createRestaurant(name, email);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get(':id')
  async getRestaurant(@Param('id') id: string): Promise<Restaurant> {
    const restaurantId = parseInt(id);
    if (isNaN(restaurantId)) {
      throw new HttpException('Invalid restaurant ID', HttpStatus.BAD_REQUEST);
    }

    const restaurant = await this.restaurantServiceService.getRestaurant(restaurantId);
    if (!restaurant) {
      throw new HttpException('Restaurant not found', HttpStatus.NOT_FOUND);
    }

    return restaurant;
  }

  @Post(':id/menu-items')
  async addMenuItem(
    @Param('id') id: string,
    @Body('name') name: string,
    @Body('price') price: number,
  ): Promise<MenuItem> {
    const restaurantId = parseInt(id);
    if (isNaN(restaurantId)) {
      throw new HttpException('Invalid restaurant ID', HttpStatus.BAD_REQUEST);
    }

    try {
      return await this.restaurantServiceService.addMenuItem(restaurantId, name, price);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get(':id/menu')
  async getRestaurantMenu(@Param('id') id: string): Promise<Restaurant> {
    const restaurantId = parseInt(id);
    if (isNaN(restaurantId)) {
      throw new HttpException('Invalid restaurant ID', HttpStatus.BAD_REQUEST);
    }

    try {
      return await this.restaurantServiceService.getRestaurantMenu(restaurantId);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
