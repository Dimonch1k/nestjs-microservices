import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { ClientsModule, Transport } from '@nestjs/microservices'
import { TypeOrmModule } from '@nestjs/typeorm'

import { MenuItem, Restaurant } from './entities'
import { RestaurantServiceController } from './restaurant-service.controller'
import { RestaurantServiceService } from './restaurant-service.service'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env.restaurant',
    }),
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        type: 'postgres',
        host: 'localhost',
        port: 5432,
        username: 'postgres',
        password: 'postgres',
        database: 'food_delivery_restaurants',
        entities: [Restaurant, MenuItem],
        synchronize: true,
      }),
    }),
    TypeOrmModule.forFeature([Restaurant, MenuItem]),
    ClientsModule.register([
      {
        name: 'RABBITMQ_CLIENT',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://localhost:5672'],
          queue: 'restaurant_events',
          queueOptions: {
            durable: true,
          },
          exchange: '',
          routingKey: 'order_events',
          prefetchCount: 1,
        },
      },
    ]),
  ],
  controllers: [RestaurantServiceController],
  providers: [RestaurantServiceService],
})
export class RestaurantServiceModule {}
