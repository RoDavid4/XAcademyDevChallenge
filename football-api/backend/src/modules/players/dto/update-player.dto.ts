import { IsOptional, IsString, IsInt, Min, Max } from 'class-validator';

export class UpdatePlayerDto {
  @IsOptional() @IsString() long_name?: string;
  @IsOptional() @IsString() club_name?: string;
  @IsOptional() @IsString() player_positions?: string;
  @IsOptional() @IsString() nationality_name?: string;
  @IsOptional() @IsString() fifa_version?: string;
  
  @IsOptional() @IsInt() @Min(15) @Max(50) age?: number;
  
  @IsOptional() @IsInt() @Min(1) @Max(99) overall?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) pace?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) shooting?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) passing?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) dribbling?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) defending?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) physic?: number;
  
  @IsOptional() @IsInt() @Min(1) @Max(99) goalkeeping_diving?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) goalkeeping_handling?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) goalkeeping_kicking?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) goalkeeping_positioning?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) goalkeeping_reflexes?: number;
  @IsOptional() @IsInt() @Min(1) @Max(99) goalkeeping_speed?: number;
}
