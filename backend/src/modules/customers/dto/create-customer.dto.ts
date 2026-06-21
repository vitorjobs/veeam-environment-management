import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { CustomerCriticality } from '../enums/customer-criticality.enum';
import { ServiceWindow } from '../enums/service-window.enum';

export class CreateCustomerDto {
  @ApiPropertyOptional({ example: 'Hospital Alfa' })
  @IsString()
  @MaxLength(160)
  name!: string;

  @ApiPropertyOptional({ example: 'Saude' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  segment?: string;

  @ApiPropertyOptional({ enum: CustomerCriticality, example: CustomerCriticality.CRITICAL })
  @IsOptional()
  @IsEnum(CustomerCriticality)
  criticality?: CustomerCriticality;

  @ApiPropertyOptional({ enum: ServiceWindow, example: ServiceWindow.TWENTY_FOUR_BY_SEVEN })
  @IsOptional()
  @IsEnum(ServiceWindow)
  serviceWindow?: ServiceWindow;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  differentiatedService?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  hasServiceCatalog?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  hasPriorityMatrix?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  hasOfficialSeverity?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  monthlyReports?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  periodicMeetings?: boolean;

  @ApiPropertyOptional({ example: 'Janela contratual + status normalizado Veeam' })
  @IsOptional()
  @IsString()
  @MaxLength(240)
  slaMeasurementMethod?: string;

  @ApiPropertyOptional({ example: 'Gerencia de Operacao Backup' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  slaValidator?: string;
}
