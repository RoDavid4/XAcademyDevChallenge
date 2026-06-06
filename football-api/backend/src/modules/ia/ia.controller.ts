import { Controller, Post, Get, Param, ParseIntPipe, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { IaService } from './ia.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('ia')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/players')
export class IaController {
  constructor(private readonly iaService: IaService) {}

  @Get('ai/status')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Check if the AI model is installed' })
  @ApiResponse({ status: 200, description: 'AI status retrieved' })
  async checkModelStatus() {
    return this.iaService.checkModelStatus();
  }

  @Post('ai/install')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Initialize and pull the AI model' })
  @ApiResponse({ status: 200, description: 'AI model installed successfully' })
  async installModel() {
    return this.iaService.installModel();
  }

  @Post(':id/ai-analysis')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate AI analysis for a player' })
  @ApiResponse({ status: 200, description: 'AI analysis generated successfully' })
  @ApiResponse({ status: 404, description: 'Player not found' })
  async getPlayerAnalysis(@Param('id', ParseIntPipe) id: number) {
    return this.iaService.generateAnalysis(id);
  }
}
