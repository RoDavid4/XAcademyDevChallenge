import { IsOptional, IsInt, Min, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetPlayersFilterDto {
  @ApiPropertyOptional({ description: 'Page number for pagination', minimum: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ description: 'Number of items per page', minimum: 1, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number;

  @ApiPropertyOptional({ description: 'Filter by player long name (partial match)' })
  @IsOptional()
  @IsString()
  long_name?: string;

  @ApiPropertyOptional({ description: 'Filter by player club name (partial match)' })
  @IsOptional()
  @IsString()
  club_name?: string;

  @ApiPropertyOptional({ description: 'Filter by player positions (partial match, e.g. ST, GK)' })
  @IsOptional()
  @IsString()
  player_positions?: string;
}
