import { Injectable, Inject, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';

@Injectable()
export class KafkaService implements OnModuleInit, OnModuleDestroy {
  constructor(
    @Inject('KAFKA_SERVICE') private readonly kafkaClient: ClientKafka,
  ) {}

  async onModuleInit() {
    // Subscribe to topics if you are consuming messages
    this.kafkaClient.subscribeToResponseOf('property.created');
    this.kafkaClient.subscribeToResponseOf('user.registered');
    
    await this.kafkaClient.connect();
    console.log('Connected to Kafka successfully!');
  }

  async onModuleDestroy() {
    await this.kafkaClient.close();
  }

  /**
   * Emit an event to a Kafka topic without waiting for a response
   */
  emitEvent(topic: string, data: any) {
    this.kafkaClient.emit(topic, data);
  }

  /**
   * Send a message to a Kafka topic and wait for a response
   */
  sendMessage(topic: string, data: any) {
    return this.kafkaClient.send(topic, data);
  }
}
