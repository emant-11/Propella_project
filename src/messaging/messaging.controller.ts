import { Controller, Post, Get, Patch, Body, Param, UseGuards, Request } from '@nestjs/common';
import { MessagingService } from './messaging.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('messaging')
@UseGuards(AuthGuard('jwt'))
export class MessagingController {
  constructor(private readonly messagingService: MessagingService) {}

  @Post('conversations')
  startConversation(@Body('receiverId') receiverId: number, @Request() req) {
    return this.messagingService.startConversation(req.user.id, receiverId);
  }

  @Get('conversations')
  getConversations(@Request() req) {
    return this.messagingService.getConversations(req.user.id);
  }

  @Get('conversations/:id/messages')
  getMessages(@Param('id') conversationId: string) {
    return this.messagingService.getMessages(conversationId);
  }

  @Patch('messages/:id/seen')
  markAsSeen(@Param('id') messageId: number) {
    return this.messagingService.markAsSeen(messageId);
  }
}