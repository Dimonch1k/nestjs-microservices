export const RABBITMQ_EVENTS = {
  ORDER_CREATED: 'order.created',
  ORDER_STATUS_UPDATED: 'order.status_updated',
} as const;

export const REDIS_CHANNELS = {
  RESTAURANT_NOTIFICATIONS: 'notifications:restaurant',
  CUSTOMER_NOTIFICATIONS: 'notifications:customer',
} as const;

export const RABBITMQ_QUEUES = {
  ORDER_EVENTS: 'order_events',
  RESTAURANT_EVENTS: 'restaurant_events',
  NOTIFICATION_EVENTS: 'notification_events',
} as const;
