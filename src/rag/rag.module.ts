import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RagController } from './rag.controller';
import { RagService } from './rag.service';
import { AiModule } from '../ai/ai.module';
import { ContractTemplate } from '../contracts/contract-template.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ContractTemplate]),
    AiModule,
  ],
  controllers: [RagController],
  providers: [RagService],
})
export class RagModule {}