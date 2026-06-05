import { Player } from '../../entities/player.entity';
import { IPlayerRepository } from '../../interfaces/player-repository.interface';
import { GetPlayersFilterDto } from '../../dto/get-players-filter.dto';

export class InMemoryPlayerRepository implements IPlayerRepository {
  private players: Player[] = [];

  async findAll(): Promise<Player[]> {
    return Promise.resolve([...this.players]);
  }

  async findOneById(id: number): Promise<Player | undefined> {
    return this.players.find((p) => p.id === id);
  }

  async findOneByCriteria(long_name: string, club_name: string, fifa_version: string): Promise<Player | undefined> {
    return this.players.find(p => 
      p.long_name === long_name && 
      p.fifa_version === fifa_version && 
      (club_name ? p.club_name === club_name : true)
    );
  }

  async findTimelineByName(name: string): Promise<Player[]> {
    const matched = this.players.filter((p) => p.long_name === name);
    matched.sort((a, b) => a.fifa_version.localeCompare(b.fifa_version));
    return matched;
  }

  async findAllPaginated(filters: GetPlayersFilterDto): Promise<{ rows: Player[]; count: number }> {
    // Basic mock logic for in-memory repo
    return Promise.resolve({ rows: [...this.players], count: this.players.length });
  }

  async findAllForExport(filters: GetPlayersFilterDto): Promise<Player[]> {
    return Promise.resolve([...this.players]);
  }

  async update(id: number, data: any): Promise<Player | undefined> {
    const playerIndex = this.players.findIndex((p) => p.id === id);
    if (playerIndex === -1) return Promise.resolve(undefined);
    
    this.players[playerIndex] = { ...this.players[playerIndex], ...data };
    return Promise.resolve(this.players[playerIndex]);
  }

  async create(data: any): Promise<Player> {
    const newId = this.players.length > 0 ? Math.max(...this.players.map(p => p.id)) + 1 : 1;
    const newPlayer = new Player();
    Object.assign(newPlayer, { id: newId, ...data });
    this.players.push(newPlayer);
    return Promise.resolve(newPlayer);
  }
}
