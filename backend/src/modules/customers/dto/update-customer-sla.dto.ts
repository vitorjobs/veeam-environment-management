import { PartialType } from '@nestjs/swagger';
import { CreateCustomerSlaDto } from './create-customer-sla.dto';

export class UpdateCustomerSlaDto extends PartialType(CreateCustomerSlaDto) {}
