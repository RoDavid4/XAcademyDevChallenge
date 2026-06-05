import { Inject, Injectable } from '@nestjs/common';
import { IPlayerRepository } from './interfaces/player-repository.interface';
import { Player } from './entities/player.entity';
import { GetPlayersFilterDto } from './dto/get-players-filter.dto';
import { Readable } from 'stream';
import * as csvParser from 'csv-parser';

@Injectable()
export class PlayersService {
  constructor(
    @Inject('IPlayerRepository')
    private readonly playerRepository: IPlayerRepository,
  ) {}

  getPlayerById(id: number): Promise<Player | undefined> {
    return this.playerRepository.findOneById(id);
  }

  async getPlayerTimeline(name: string) {
    const fixedName = Buffer.from(name, 'utf8').toString('latin1');
    const players = await this.playerRepository.findTimelineByName(fixedName);
    
    return players.map(p => {
      const isGk = p.player_positions && p.player_positions.includes('GK');
      
      if (isGk) {
        return {
          fifa_version: p.fifa_version,
          overall: p.overall,
          is_gk: true,
          gk_diving: p.goalkeeping_diving,
          gk_handling: p.goalkeeping_handling,
          gk_kicking: p.goalkeeping_kicking,
          gk_reflexes: p.goalkeeping_reflexes,
          gk_speed: p.goalkeeping_speed,
          gk_positioning: p.goalkeeping_positioning
        };
      }

      return {
        fifa_version: p.fifa_version,
        overall: p.overall,
        is_gk: false,
        pace: p.pace,
        shooting: p.shooting,
        passing: p.passing,
        dribbling: p.dribbling,
        defending: p.defending,
        physic: p.physic
      };
    });
  }

  async updatePlayer(id: number, data: any): Promise<Player | undefined> {
    return this.playerRepository.update(id, data);
  }

  async createPlayer(data: any): Promise<Player> {
    return this.playerRepository.create(data);
  }

  // 1. AGREGADO: Helper interno para contrarrestar el ruido de Sequelize en los filtros
  private fixFilterEncoding(filters: GetPlayersFilterDto): GetPlayersFilterDto {
    const fixedFilters = { ...filters };

    if (fixedFilters.long_name) {
      fixedFilters.long_name = Buffer.from(fixedFilters.long_name, 'utf8').toString('latin1');
    }
    if (fixedFilters.club_name) {
      fixedFilters.club_name = Buffer.from(fixedFilters.club_name, 'utf8').toString('latin1');
    }

    return fixedFilters;
  }

  async getPlayers(filters: GetPlayersFilterDto) {
    // Aplicamos el contra-escudo usando las propiedades con guión bajo
    const fixedFilters = this.fixFilterEncoding(filters);
    
    // Se lo mandamos al repositorio (que va a usar long_name y club_name mapeados limpios)
    const { rows, count } = await this.playerRepository.findAllPaginated(fixedFilters);
    const limit = filters.limit || 10;
    const page = filters.page || 1;
    
    return {
      data: rows,
      meta: {
        totalItems: count,
        itemCount: rows.length,
        itemsPerPage: limit,
        totalPages: Math.ceil(count / limit),
        currentPage: page,
      },
    };
  }

  async exportPlayersCsv(filters: GetPlayersFilterDto): Promise<string> {
    // MODIFICADO: También fixeamos los filtros acá para que la exportación respete la búsqueda
    const fixedFilters = this.fixFilterEncoding(filters);
    const players = await this.playerRepository.findAllForExport(fixedFilters);
    
    const headers = [
      'id', 'fifa_version', 'long_name', 'club_name', 'player_positions',
      'nationality_name', 'age', 'overall', 'pace', 'shooting',
      'passing', 'dribbling', 'defending', 'physic'
    ];
    
    const rows = players.map(p => {
      // Escape strings containing commas by wrapping them in quotes
      const escapeCsv = (str: string) => `"${str.replace(/"/g, '""')}"`;

      return [
        p.id,
        escapeCsv(p.fifa_version),
        escapeCsv(p.long_name),
        escapeCsv(p.club_name),
        escapeCsv(p.player_positions),
        escapeCsv(p.nationality_name),
        p.age,
        p.overall,
        p.pace,
        p.shooting,
        p.passing,
        p.dribbling,
        p.defending,
        p.physic
      ].join(',');
    });
    
    return '\uFEFF' + [headers.join(','), ...rows].join('\n');
  }

  async uploadCsv(file: Express.Multer.File): Promise<{ success: number; failed: number }> {
    let successCount = 0;
    let failedCount = 0;

    const stream = Readable.from(file.buffer).pipe(csvParser());

    for await (const row of stream) {
      try {
        let fifaVer = String(row.fifa_version || 'FIFA 24');
        if (fifaVer.includes('.0')) {
          fifaVer = fifaVer.replace('.0', '');
        }

        const createDto = {
          fifa_version: fifaVer,
          long_name: row.long_name,
          club_name: row.club_name,
          player_positions: row.player_positions,
          nationality_name: row.nationality_name,
          age: parseInt(row.age, 10),
          overall: parseInt(row.overall, 10),
          pace: parseInt(row.pace, 10) || null,
          shooting: parseInt(row.shooting, 10) || null,
          passing: parseInt(row.passing, 10) || null,
          dribbling: parseInt(row.dribbling, 10) || null,
          defending: parseInt(row.defending, 10) || null,
          physic: parseInt(row.physic, 10) || null,
          goalkeeping_diving: parseInt(row.goalkeeping_diving, 10) || null,
          goalkeeping_handling: parseInt(row.goalkeeping_handling, 10) || null,
          goalkeeping_kicking: parseInt(row.goalkeeping_kicking, 10) || null,
          goalkeeping_positioning: parseInt(row.goalkeeping_positioning, 10) || null,
          goalkeeping_reflexes: parseInt(row.goalkeeping_reflexes, 10) || null,
          goalkeeping_speed: parseInt(row.goalkeeping_speed, 10) || null,
        };

        if (!createDto.long_name || !createDto.club_name || isNaN(createDto.age) || isNaN(createDto.overall)) {
          throw new Error('Faltan datos obligatorios o son inválidos');
        }

        await this.createPlayer(createDto);
        successCount++;
      } catch (err) {
        console.error('Error procesando fila:', (err as Error).message, row);
        failedCount++;
      }
    }

    return { success: successCount, failed: failedCount };
  }
}