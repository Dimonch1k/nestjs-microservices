export interface CreateOrderDto {
  customerName: string;
  customerEmail: string;
  restaurantId: number;
  items: OrderItemDto[];
}

export interface OrderItemDto {
  itemName: string;
  quantity: number;
  price: number;
}

export interface OrderResponseDto {
  id: number;
  customerName: string;
  customerEmail: string;
  restaurantId: number;
  items: OrderItemDto[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
}

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PREPARING = 'preparing',
  READY = 'ready',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export interface OrderEvent {
  orderId: number;
  restaurantId: number;
  status: OrderStatus;
  timestamp: Date;
}
