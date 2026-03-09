import {
  IsString,
  IsOptional,
  IsEnum,
  IsInt,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class CreateImageNodeDto {
  @ApiPropertyOptional({ description: '父节点ID' })
  @IsOptional()
  @IsUUID()
  parentId?: string;

  @ApiPropertyOptional({ enum: ['original', 'ai_edit'], default: 'original' })
  @IsOptional()
  @IsEnum(['original', 'ai_edit'] as const)
  type?: 'original' | 'ai_edit' = 'original';

  @ApiPropertyOptional({ description: '描述' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({ description: 'AI prompt' })
  @IsOptional()
  @IsString()
  prompt?: string;

  @ApiPropertyOptional({ description: 'AI 参数 JSON' })
  @IsOptional()
  @IsString()
  parameters?: string;

  @ApiPropertyOptional({ description: '图片宽度' })
  @IsOptional()
  @IsInt()
  @Min(1)
  width?: number;

  @ApiPropertyOptional({ description: '图片高度' })
  @IsOptional()
  @IsInt()
  @Min(1)
  height?: number;
}

export class UpdateImageNodeDto {
  @ApiPropertyOptional({ description: '描述' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({ enum: ['pending', 'processing', 'done', 'failed'] })
  @IsOptional()
  @IsEnum(['pending', 'processing', 'done', 'failed'] as const)
  status?: 'pending' | 'processing' | 'done' | 'failed';
}
