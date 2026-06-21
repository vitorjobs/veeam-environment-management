import { PartialType } from '@nestjs/swagger';
import { CreateCriticalAssetDto } from './create-critical-asset.dto';

export class UpdateCriticalAssetDto extends PartialType(CreateCriticalAssetDto) {}
