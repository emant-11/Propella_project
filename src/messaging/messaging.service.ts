import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Conversation } from './conversation.entity';
import { Message } from './message.entity';

@Injectable()
export class MessagingService {
  constructor(
    @InjectRepository(Conversation)
    private conversationRepository: Repository<Conversation>,
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,
  ) {}

  async startConversation(senderId: number, receiverId: number): Promise<Conversation> {
    const existing = await this.conversationRepository.findOne({
      where: { sender: { id: senderId }, receiver: { id: receiverId } },
    });
    if (existing) return existing;

    const conversation = this.conversationRepository.create({
      sender: { id: senderId },
      receiver: { id: receiverId },
    });
    return this.conversationRepository.save(conversation);
  }

  async getConversations(userId: number): Promise<Conversation[]> {
    return this.conversationRepository.find({
      where: [{ sender: { id: userId } }, { receiver: { id: userId } }],
      relations: ['sender', 'receiver'],
    });
  }

  async sendMessage(conversationId: string, senderId: number, content: string): Promise<Message> {
    const message = this.messageRepository.create({
      conversation: { id: conversationId },
      sender: { id: senderId },
      content,
      isSeen: false,
    });
    return this.messageRepository.save(message);
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    return this.messageRepository.find({
      where: { conversation: { id: conversationId } },
      relations: ['sender'],
    });
  }

  async markAsSeen(messageId: number): Promise<Message> {
    const message = await this.messageRepository.findOne({ where: { id: messageId } });
    message.isSeen = true;
    return this.messageRepository.save(message);
  }
}