import { IsNotEmpty, IsString, IsInt, Min, Max, IsOptional } from 'class-validator';

export class CreatePlayerDto {
  @IsNotEmpty() @IsString() long_name!: string;
  @IsNotEmpty() @IsString() club_name!: string;
  @IsNotEmpty() @IsString() player_positions!: string;
  @IsNotEmpty() @IsString() nationality_name!: string;
  @IsNotEmpty() @IsString() fifa_version!: string;
  
  @IsNotEmpty() @IsInt() @Min(15) @Max(50) age!: number;
  
  @IsNotEmpty() @IsInt() @Min(1) @Max(99) overall!: number;
  
  // Standard stats
  @IsOptional() @IsInt() @Min(1) @Max(99) pace?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) shooting?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) passing?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) dribbling?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) defending?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) physic?: number;
  
  // GK stats
  @IsOptional() @IsInt() @Min(1) @Max(99) goalkeeping_diving?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) goalkeeping_handling?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) goalkeeping_kicking?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) goalkeeping_positioning?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) goalkeeping_reflexes?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) goalkeeping_speed?: number;
}
