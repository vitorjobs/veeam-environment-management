import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class VeeamEndpointCredentialsDto {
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

  @ApiPropertyOptional({ example: 'SenhaFutura' })
  @IsOptional()
  @IsString()
  @MaxLength(240)
  password?: string;

  @ApiPropertyOptional({ example: '1.3-rev1' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  apiVersion?: string;
}

export class CreateCustomerMonitoringDto {
  @ApiPropertyOptional({ example: 'Monitoramento principal' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  name?: string;

  @ApiPropertyOptional({ type: VeeamEndpointCredentialsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => VeeamEndpointCredentialsDto)
  vbr?: VeeamEndpointCredentialsDto;

  @ApiPropertyOptional({ type: VeeamEndpointCredentialsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => VeeamEndpointCredentialsDto)
  one?: VeeamEndpointCredentialsDto;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  mockMode?: boolean;

  @ApiPropertyOptional({ example: 30 })
  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(1440)
  collectionIntervalMinutes?: number;
}
