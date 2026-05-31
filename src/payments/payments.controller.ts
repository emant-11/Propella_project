import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('create-intent')
  createPaymentIntent(
    @Body('amount') amount: number,
    @Body('currency') currency: string,
  ) {
    return this.paymentsService.createPaymentIntent(amount, currency);
  }

  @Get('confirm/:id')
  confirmPayment(@Param('id') paymentIntentId: string) {
    return this.paymentsService.confirmPayment(paymentIntentId);
  }

  @Post('refund/:id')
  createRefund(@Param('id') paymentIntentId: string) {
    return this.paymentsService.createRefund(paymentIntentId);
  }
}