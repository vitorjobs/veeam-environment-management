import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsDateString, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateCustomerContractDto {
  @ApiPropertyOptional({ example: 'Contrato Backup Hospital Alfa' })
  @IsString()
  @MaxLength(160)
  name!: string;

  @ApiPropertyOptional({ example: 'Monitoramento Veeam, tratamento de falhas e relatorio mensal' })
  @IsOptional()
  @IsString()
  @MaxLength(240)
  serviceScope?: string;

  @ApiPropertyOptional({ example: '2026-01-01' })
  @IsDateString()
  startDate!: string;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  hasPenalty?: boolean;

  @ApiPropertyOptional({ example: 'Penalidade por incidente critico fora do SLA.' })
  @IsOptional()
  @IsString()
  @MaxLength(240)
  penaltyNotes?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
