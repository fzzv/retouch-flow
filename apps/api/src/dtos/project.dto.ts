import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsEnum,
  IsInt,
  Min,
  Max,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateProjectDto {
  @ApiProperty({ example: 'My Project' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name!: string;
}

export class UpdateProjectDto {
  @ApiPropertyOptional({ example: 'Renamed Project' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isFavorite?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isArchived?: boolean;

  @ApiPropertyOptional({ enum: ['ready', 'processing', 'failed'] })
  @IsOptional()
  @IsEnum(['ready', 'processing', 'failed'] as const)
  status?: 'ready' | 'processing' | 'failed';
}

export class ListProjectsQueryDto {
  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ example: 12, default: 12 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number = 12;

  @ApiPropertyOptional({ example: 'keyword' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: ['all', 'recent', 'favorites', 'archived'], default: 'all' })
  @IsOptional()
  @IsEnum(['all', 'recent', 'favorites', 'archived'] as const)
  tab?: 'all' | 'recent' | 'favorites' | 'archived' = 'all';

  @ApiPropertyOptional({ enum: ['updatedAt', 'createdAt', 'name'], default: 'updatedAt' })
  @IsOptional()
  @IsEnum(['updatedAt', 'createdAt', 'name'] as const)
  sortBy?: 'updatedAt' | 'createdAt' | 'name' = 'updatedAt';

  @ApiPropertyOptional({ enum: ['asc', 'desc'], default: 'desc' })
  @IsOptional()
  @IsEnum(['asc', 'desc'] as const)
  sortOrder?: 'asc' | 'desc' = 'desc';
}
