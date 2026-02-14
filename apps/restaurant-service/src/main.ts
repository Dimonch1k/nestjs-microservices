import { NestFactory } from '@nestjs/core';
import { RestaurantServiceModule } from './restaurant-service.module';

async function bootstrap() {
  const app = await NestFactory.create(RestaurantServiceModule);
  await app.listen(process.env.PORT ?? 3002);
  console.log('Restaurant Service running on port', process.env.PORT ?? 3002);
}
bootstrap();
