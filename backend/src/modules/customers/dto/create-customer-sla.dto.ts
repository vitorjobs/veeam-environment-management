import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { CustomerCriticality } from '../enums/customer-criticality.enum';
import { ServiceWindow } from '../enums/service-window.enum';

export class CreateCustomerSlaDto {
  @ApiPropertyOptional({ example: 'uuid-do-contrato' })
  @IsOptional()
  @IsString()
  contractId?: string;

  @ApiPropertyOptional({ enum: CustomerCriticality, example: CustomerCriticality.CRITICAL })
  @IsEnum(CustomerCriticality)
  severity!: CustomerCriticality;

  @ApiPropertyOptional({ example: 'Backup e recuperacao' })
  @IsString()
  @MaxLength(120)
  serviceType!: string;

  @ApiPropertyOptional({ example: 15 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(43200)
  responseMinutes?: number;

  @ApiPropertyOptional({ example: 120 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(43200)
  resolutionMinutes?: number;

  @ApiPropertyOptional({ example: 30 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(43200)
  rpoMinutes?: number;

  @ApiPropertyOptional({ example: 120 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(43200)
  rtoMinutes?: number;

  @ApiPropertyOptional({ enum: ServiceWindow, example: ServiceWindow.TWENTY_FOUR_BY_SEVEN })
  @IsOptional()
  @IsEnum(ServiceWindow)
  businessHours?: ServiceWindow;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isSensitive?: boolean;

  @ApiPropertyOptional({ example: 'Medido por abertura de incidente e restore point valido.' })
  @IsOptional()
  @IsString()
  @MaxLength(240)
  measurementNotes?: string;
}
