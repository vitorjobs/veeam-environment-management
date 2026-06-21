import { PartialType } from '@nestjs/swagger';
import { CreateCustomerContractDto } from './create-customer-contract.dto';

export class UpdateCustomerContractDto extends PartialType(CreateCustomerContractDto) {}
