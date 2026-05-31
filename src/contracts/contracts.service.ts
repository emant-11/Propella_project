import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContractTemplate } from './contract-template.entity';

export enum ContractStatus {
  DRAFT = 'draft',
  REVIEW = 'review',
  SIGNED = 'signed',
}

@Injectable()
export class ContractsService {
  constructor(
    @InjectRepository(ContractTemplate)
    private contractRepository: Repository<ContractTemplate>,
  ) {}

  async createTemplate(userId: number, title: string, content: string): Promise<ContractTemplate> {
    const template = this.contractRepository.create({
      title,
      content,
      user: { id: userId },
    });
    return this.contractRepository.save(template);
  }

  async getTemplates(userId: number): Promise<ContractTemplate[]> {
    return this.contractRepository.find({
      where: { user: { id: userId } },
    });
  }

  async updateStatus(id: number, status: ContractStatus): Promise<ContractTemplate> {
    const template = await this.contractRepository.findOne({ where: { id } });
    if (!template) throw new NotFoundException('Contract not found');
    template.status = status;
    return this.contractRepository.save(template);
  }
}