import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateBackupEvidenceDto {
  @ApiPropertyOptional({ example: 'restore-test' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  type?: string;

  @ApiPropertyOptional({ example: 'Hospital Alfa' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  customerName?: string;

  @ApiPropertyOptional({ example: 'Restore test validado em ambiente isolado.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}
