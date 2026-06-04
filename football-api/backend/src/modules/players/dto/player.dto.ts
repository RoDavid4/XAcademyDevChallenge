export class PlayerDto {
  id: number;
  fifa_version: string;
  long_name: string;
  club_name: string;
  player_positions: string;
  nationality_name: string;
  age: number;
  overall: number;
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defending: number;
  physic: number;
  goalkeeping_diving: number;
  goalkeeping_handling: number;
  goalkeeping_kicking: number;
  goalkeeping_positioning: number;
  goalkeeping_reflexes: number;
  goalkeeping_speed: number;

  constructor(partial: Partial<PlayerDto>) {
    Object.assign(this, partial);
  }
}
