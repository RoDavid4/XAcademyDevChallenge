import {
  Controller,
  Get,
  Patch,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseIntPipe,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PlayersService } from './players.service';
import { PlayerDto } from './dto/player.dto';
import { UpdatePlayerDto } from './dto/update-player.dto';
import { CreatePlayerDto } from './dto/create-player.dto';
import { GetPlayersFilterDto } from './dto/get-players-filter.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('players')
@ApiBearerAuth()
@Controller('api/players')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PlayersController {
  constructor(private readonly playersService: PlayersService) {}

  @Get('export')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Export players to CSV' })
  @ApiResponse({ status: 200, description: 'CSV file containing players data' })
  async exportPlayers(
    @Query() filters: GetPlayersFilterDto,
    @Res() res: Response,
  ) {
    const csvContent = await this.playersService.exportPlayersCsv(filters);
    
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="players.csv"');
    res.status(HttpStatus.OK).send(Buffer.from(csvContent, 'utf8'));
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get paginated list of players' })
  @ApiResponse({ status: 200, description: 'List of players matching filters' })
  async getPlayers(@Query() filters: GetPlayersFilterDto) {
    const result = await this.playersService.getPlayers(filters);
    return {
      data: result.data.map((player) => new PlayerDto(player)),
      meta: result.meta,
    };
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get player by ID' })
  @ApiResponse({ status: 200, description: 'Player details' })
  @ApiResponse({ status: 404, description: 'Player not found' })
  async getPlayerById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<PlayerDto | undefined> {
    const player = await this.playersService.getPlayerById(id);
    if (!player) {
      throw new NotFoundException(`Player with ID ${id} not found.`);
    }
    return new PlayerDto(player);
  }

  @Patch(':id')
  @Roles('ADMIN')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update player by ID (ADMIN only)' })
  @ApiResponse({ status: 200, description: 'Player updated successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Player not found' })
  async updatePlayer(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdatePlayerDto,
  ): Promise<PlayerDto> {
    const updated = await this.playersService.updatePlayer(id, updateDto);
    if (!updated) {
      throw new NotFoundException(`Player with ID ${id} not found.`);
    }
    return new PlayerDto(updated);
  }

  @Post()
  @Roles('ADMIN')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new player (ADMIN only)' })
  @ApiResponse({ status: 201, description: 'Player created successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async createPlayer(@Body() createDto: CreatePlayerDto): Promise<PlayerDto> {
    const newPlayer = await this.playersService.createPlayer(createDto);
    return new PlayerDto(newPlayer);
  }
}
