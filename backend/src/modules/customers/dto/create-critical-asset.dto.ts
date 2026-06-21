import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { CustomerCriticality } from '../enums/customer-criticality.enum';

export class CreateCriticalAssetDto {
  @ApiPropertyOptional({ example: 'ERP Producao' })
  @IsString()
  @MaxLength(160)
  name!: string;

  @ApiPropertyOptional({ example: 'VMware VM' })
  @IsString()
  @MaxLength(80)
  assetType!: string;

  @ApiPropertyOptional({ example: 'Backup VM' })
  @IsString()
  @MaxLength(120)
  serviceName!: string;

  @ApiPropertyOptional({ enum: CustomerCriticality, example: CustomerCriticality.HIGH })
  @IsOptional()
  @IsEnum(CustomerCriticality)
  criticality?: CustomerCriticality;

  @ApiPropertyOptional({ example: 60 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(43200)
  rpoMinutes?: number;

  @ApiPropertyOptional({ example: 240 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(43200)
  rtoMinutes?: number;
}
