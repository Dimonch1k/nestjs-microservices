export interface CreateRestaurantDto {
  name: string;
  email: string;
}

export interface RestaurantResponseDto {
  id: number;
  name: string;
  email: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateMenuItemDto {
  restaurantId: number;
  name: string;
  price: number;
}

export interface MenuItemResponseDto {
  id: number;
  restaurantId: number;
  name: string;
  price: number;
  isAvailable: boolean;
}

export interface RestaurantMenuDto {
  restaurant: RestaurantResponseDto;
  menuItems: MenuItemResponseDto[];
}
