import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class NotificationsService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  async sendEmail(to: string, subject: string, text: string) {
    await this.transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      text,
    });
    return { success: true, message: 'Email sent successfully!' };
  }

  async sendNewMessageNotification(to: string, senderName: string) {
    return this.sendEmail(
      to,
      'New Message Received',
      `You have a new message from ${senderName}!`,
    );
  }

  async sendContractUpdateNotification(to: string, status: string) {
    return this.sendEmail(
      to,
      'Contract Status Updated',
      `Your contract status has been updated to: ${status}`,
    );
  }

  async sendPropertyAlertNotification(to: string, propertyTitle: string) {
    return this.sendEmail(
      to,
      'New Property Alert',
      `A new property matching your interests: ${propertyTitle}`,
    );
  }
}