import { Controller, Post, Get, Body, Param, UseGuards, Request, Patch } from '@nestjs/common';
import { ContractsService, ContractStatus } from './contracts.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('contracts')
@UseGuards(AuthGuard('jwt'))
export class ContractsController {
  constructor(private readonly contractsService: ContractsService) {}

  @Post()
  createTemplate(
    @Body('title') title: string,
    @Body('content') content: string,
    @Request() req,
  ) {
    return this.contractsService.createTemplate(req.user.id, title, content);
  }

  @Get()
  getTemplates(@Request() req) {
    return this.contractsService.getTemplates(req.user.id);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: number,
    @Body('status') status: ContractStatus,
  ) {
    return this.contractsService.updateStatus(id, status);
  }
}