import { Type } from 'class-transformer'
import { IsEmail, IsNotEmpty, IsNumber, IsString, Min, ValidateNested } from 'class-validator'

export class OrderItemDto {
  @IsString()
  @IsNotEmpty()
  itemName: string;

  @IsNumber()
  @Min(1)
  quantity: number;

  @IsNumber()
  @Min(0)
  price: number;
}

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  customerName: string;

  @IsEmail()
  customerEmail: string;

  @IsNumber()
  @Min(1)
  restaurantId: number;

  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];
}
