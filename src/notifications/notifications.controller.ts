import { Controller, Post, Body } from '@nestjs/common';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('email')
  sendEmail(
    @Body('to') to: string,
    @Body('subject') subject: string,
    @Body('text') text: string,
  ) {
    return this.notificationsService.sendEmail(to, subject, text);
  }

  @Post('new-message')
  sendNewMessage(
    @Body('to') to: string,
    @Body('senderName') senderName: string,
  ) {
    return this.notificationsService.sendNewMessageNotification(to, senderName);
  }

  @Post('contract-update')
  sendContractUpdate(
    @Body('to') to: string,
    @Body('status') status: string,
  ) {
    return this.notificationsService.sendContractUpdateNotification(to, status);
  }

  @Post('property-alert')
  sendPropertyAlert(
    @Body('to') to: string,
    @Body('propertyTitle') propertyTitle: string,
  ) {
    return this.notificationsService.sendPropertyAlertNotification(to, propertyTitle);
  }
}