import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class UpdateCustomerMonitoringDto {
  @ApiPropertyOptional({ example: 'VBR Producao' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  name?: string;

  @ApiPropertyOptional({ example: 'https://vbr-cliente.local:9419' })
  @IsOptional()
  @IsString()
  @MaxLength(260)
  endpoint?: string;

  @ApiPropertyOptional({ example: 'svc-api-veeam' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  username?: string;

  @ApiPropertyOptional({ example: 'NovaSenha' })
  @IsOptional()
  @IsString()
  @MaxLength(240)
  password?: string;

  @ApiPropertyOptional({ example: '1.3-rev1' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  apiVersion?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  mockMode?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @ApiPropertyOptional({ example: 30 })
  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(1440)
  collectionIntervalMinutes?: number;
}
