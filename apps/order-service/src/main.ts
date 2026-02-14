import { NestFactory } from '@nestjs/core'
import { OrderServiceModule } from './order-service.module'

async function bootstrap() {
  const app = await NestFactory.create(OrderServiceModule);
  await app.listen(process.env.PORT ?? 3001);
  console.log('Order Service running on port', process.env.PORT ?? 3001);
}
bootstrap();
