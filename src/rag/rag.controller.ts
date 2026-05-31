import { Controller, Post, Body, Request, UseGuards } from '@nestjs/common';
import { RagService } from './rag.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('rag')
@UseGuards(AuthGuard('jwt'))
export class RagController {
  constructor(private readonly ragService: RagService) {}

  @Post('generate-contract')
  async generateContract(
    @Body('request') request: string,
    @Request() req,
  ) {
    const contract = await this.ragService.generateContract(request, req.user.id);
    return { contract };
  }
}