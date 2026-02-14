import { Body, Controller, Get, HttpException, HttpStatus, Post } from '@nestjs/common'

import { REDIS_CHANNELS } from '../../../libs/shared/src/events/events.constants'
import { NotificationServiceService } from './notification-service.service'

@Controller('notifications')
export class NotificationServiceController {
  constructor(private readonly notificationServiceService: NotificationServiceService) {}

  @Get('test')
  async testNotification() {
    return {
      message: 'Notification Service is running',
      channels: Object.values(REDIS_CHANNELS),
      timestamp: new Date(),
    };
  }

  @Post('test')
  async sendTestNotification(
    @Body('channel') channel: string,
    @Body('message') message: string,
  ) {
    const validChannels = Object.values(REDIS_CHANNELS);
    if (!validChannels.includes(channel as any)) {
      throw new HttpException(
        `Invalid channel. Valid channels: ${validChannels.join(', ')}`,
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!message) {
      throw new HttpException('Message is required', HttpStatus.BAD_REQUEST);
    }

    try {
      await this.notificationServiceService.publishTestNotification(channel, message);
      return {
        success: true,
        channel,
        message,
        timestamp: new Date(),
      };
    } catch (error) {
      throw new HttpException(
        `Failed to send notification: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
