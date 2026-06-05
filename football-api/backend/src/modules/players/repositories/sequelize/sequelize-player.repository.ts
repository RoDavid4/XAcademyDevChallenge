import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { PlayerModel } from './player.model';
import { IPlayerRepository } from '../../interfaces/player-repository.interface';
import { Player } from '../../entities/player.entity';
import { GetPlayersFilterDto } from '../../dto/get-players-filter.dto';

@Injectable()
export class SequelizePlayerRepository implements IPlayerRepository {
  constructor(
    @InjectModel(PlayerModel)
    private readonly playerModel: typeof PlayerModel,
  ) {}

  async findAll(): Promise<Player[]> {
    const playerList = await this.playerModel.findAll();
    return playerList.map((x) => this.mapToEntity(x));
  }

  async findOneById(id: number): Promise<Player | undefined> {
    const model = await this.playerModel.findByPk(id);
    if (!model) {
      return undefined;
    }
    return this.mapToEntity(model);
  }

  async findOneByCriteria(long_name: string, club_name: string, fifa_version: string): Promise<Player | undefined> {
    const whereClause: any = {
      longName: long_name,
      fifaVersion: fifa_version
    };
    if (club_name) {
      whereClause.clubName = club_name;
    }
    const model = await this.playerModel.findOne({ where: whereClause });
    if (!model) return undefined;
    return this.mapToEntity(model);
  }

  async findTimelineByName(name: string): Promise<Player[]> {
    const playerList = await this.playerModel.findAll({
      where: { longName: name },
      order: [['fifaVersion', 'ASC']]
    });
    return playerList.map((x) => this.mapToEntity(x));
  }

  async findAllPaginated(filters: GetPlayersFilterDto): Promise<{ rows: Player[]; count: number }> {
    const { page = 1, limit = 10, long_name, club_name, player_positions } = filters;
    const offset = (page - 1) * limit;

    const whereClause: any = {};
    if (long_name) {
      whereClause.longName = { [Op.like]: `%${long_name}%` };
    }
    if (club_name) {
      whereClause.clubName = { [Op.like]: `%${club_name}%` };
    }
    if (player_positions) {
      whereClause.playerPositions = { [Op.like]: `%${player_positions}%` };
    }

    const { rows, count } = await this.playerModel.findAndCountAll({
      where: whereClause,
      limit,
      offset,
    });

    return {
      rows: rows.map((x) => this.mapToEntity(x)),
      count,
    };
  }

  async findAllForExport(filters: GetPlayersFilterDto): Promise<Player[]> {
    const { long_name, club_name, player_positions } = filters;

    const whereClause: any = {};
    if (long_name) {
      whereClause.longName = { [Op.like]: `%${long_name}%` };
    }
    if (club_name) {
      whereClause.clubName = { [Op.like]: `%${club_name}%` };
    }
    if (player_positions) {
      whereClause.playerPositions = { [Op.like]: `%${player_positions}%` };
    }

    const playerList = await this.playerModel.findAll({
      where: whereClause,
    });

    return playerList.map((x) => this.mapToEntity(x));
  }

  async update(id: number, data: any): Promise<Player | undefined> {
    const model = await this.playerModel.findByPk(id);
    if (!model) return undefined;

    const updates: any = {};
    if (data.long_name !== undefined) updates.longName = data.long_name;
    if (data.club_name !== undefined) updates.clubName = data.club_name;
    if (data.fifa_version !== undefined) {
      updates.fifaVersion = data.fifa_version;
    }
    if (data.player_positions !== undefined) updates.playerPositions = data.player_positions;
    if (data.nationality_name !== undefined) updates.nationalityName = data.nationality_name;
    
    if (data.overall !== undefined) updates.overall = data.overall;
    if (data.pace !== undefined) updates.pace = data.pace;
    if (data.shooting !== undefined) updates.shooting = data.shooting;
    if (data.passing !== undefined) updates.passing = data.passing;
    if (data.dribbling !== undefined) updates.dribbling = data.dribbling;
    if (data.defending !== undefined) updates.defending = data.defending;
    if (data.physic !== undefined) updates.physic = data.physic;
    
    if (data.goalkeeping_diving !== undefined) updates.goalkeepingDiving = data.goalkeeping_diving;
    if (data.goalkeeping_handling !== undefined) updates.goalkeepingHandling = data.goalkeeping_handling;
    if (data.goalkeeping_kicking !== undefined) updates.goalkeepingKicking = data.goalkeeping_kicking;
    if (data.goalkeeping_positioning !== undefined) updates.goalkeepingPositioning = data.goalkeeping_positioning;
    if (data.goalkeeping_reflexes !== undefined) updates.goalkeepingReflexes = data.goalkeeping_reflexes;
    if (data.goalkeeping_speed !== undefined) updates.goalkeepingSpeed = data.goalkeeping_speed;

    await model.update(updates);
    return this.mapToEntity(model);
  }

  async create(data: any): Promise<Player> {
    let version = data.fifa_version || 'FIFA 24';

    const payload = {
      fifaVersion: version,
      fifaUpdate: '1',
      playerFaceUrl: '',
      longName: data.long_name,
      clubName: data.club_name,
      playerPositions: data.player_positions,
      nationalityName: data.nationality_name,
      age: data.age,
      overall: data.overall,
      potential: data.overall,
      pace: data.pace || null,
      shooting: data.shooting || null,
      passing: data.passing || null,
      dribbling: data.dribbling || null,
      defending: data.defending || null,
      physic: data.physic || null,
      goalkeepingDiving: data.goalkeeping_diving || null,
      goalkeepingHandling: data.goalkeeping_handling || null,
      goalkeepingKicking: data.goalkeeping_kicking || null,
      goalkeepingPositioning: data.goalkeeping_positioning || null,
      goalkeepingReflexes: data.goalkeeping_reflexes || null,
      goalkeepingSpeed: data.goalkeeping_speed || null,
    };
    
    const newModel = await this.playerModel.create(payload as any);
    return this.mapToEntity(newModel);
  }

  private mapToEntity(model: PlayerModel): Player {
    if (!model) {
      throw new Error('Attempted to map null model to Player entity');
    }
    const player = new Player();
    player.id = model.id;
    player.fifa_version = model.fifaVersion || '';
    player.long_name = model.longName || '';
    player.club_name = model.clubName || '';
    player.player_positions = model.playerPositions || '';
    player.nationality_name = model.nationalityName || '';
    player.age = model.age || 0;
    player.overall = model.overall || 0;
    player.pace = model.pace || 0;
    player.shooting = model.shooting || 0;
    player.passing = model.passing || 0;
    player.dribbling = model.dribbling || 0;
    player.defending = model.defending || 0;
    player.physic = model.physic || 0;
    player.goalkeeping_diving = model.goalkeepingDiving || 0;
    player.goalkeeping_handling = model.goalkeepingHandling || 0;
    player.goalkeeping_kicking = model.goalkeepingKicking || 0;
    player.goalkeeping_positioning = model.goalkeepingPositioning || 0;
    player.goalkeeping_reflexes = model.goalkeepingReflexes || 0;
    player.goalkeeping_speed = model.goalkeepingSpeed || 0;

    return player;
  }
}
