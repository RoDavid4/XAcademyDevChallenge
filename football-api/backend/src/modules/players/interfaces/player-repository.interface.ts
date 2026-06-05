import { Player } from '../entities/player.entity';
import { GetPlayersFilterDto } from '../dto/get-players-filter.dto';

export interface IPlayerRepository {
  findAll(): Promise<Player[]>;
  findOneById(id: number): Promise<Player | undefined>;
  findOneByCriteria(long_name: string, club_name: string, fifa_version: string): Promise<Player | undefined>;
  findTimelineByName(name: string): Promise<Player[]>;
  findAllPaginated(filters: GetPlayersFilterDto): Promise<{ rows: Player[]; count: number }>;
  findAllForExport(filters: GetPlayersFilterDto): Promise<Player[]>;
  update(id: number, data: any): Promise<Player | undefined>;
  create(data: any): Promise<Player>;
}
