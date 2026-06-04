import { Inject, Injectable } from '@nestjs/common';
import { IPlayerRepository } from './interfaces/player-repository.interface';
import { Player } from './entities/player.entity';
import { GetPlayersFilterDto } from './dto/get-players-filter.dto';

@Injectable()
export class PlayersService {
  constructor(
    @Inject('IPlayerRepository')
    private readonly playerRepository: IPlayerRepository,
  ) {}

  getPlayerById(id: number): Promise<Player | undefined> {
    return this.playerRepository.findOneById(id);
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
}