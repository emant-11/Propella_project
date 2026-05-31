import { Injectable } from '@nestjs/common';
import { AiService } from '../ai/ai.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContractTemplate } from '../contracts/contract-template.entity';

@Injectable()
export class RagService {
  constructor(
    private readonly aiService: AiService,
    @InjectRepository(ContractTemplate)
    private contractRepository: Repository<ContractTemplate>,
  ) {}

  async generateContract(userRequest: string, userId: number): Promise<string> {
    const templates = await this.contractRepository.find({
      where: { user: { id: userId } },
    });

    const templateContext = templates
      .map((t) => `Title: ${t.title}\nContent: ${t.content}`)
      .join('\n\n');

    const prompt = `
      You are a real estate contract assistant.
      
      Available contract templates:
      ${templateContext || 'No templates available, generate from scratch.'}
      
      User request: ${userRequest}
      
      Generate a professional real estate contract based on the above.
    `;

    return this.aiService.generateText(prompt);
  }
}