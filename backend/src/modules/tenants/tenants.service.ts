import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tenant } from './entities/tenant.entity';

@Injectable()
export class TenantsService {
  constructor(
    @InjectRepository(Tenant)
    private readonly tenantsRepository: Repository<Tenant>,
  ) {}

  findBySlug(slug: string) {
    return this.tenantsRepository.findOne({ where: { slug } });
  }

  create(name: string, slug: string) {
    const tenant = this.tenantsRepository.create({ name, slug });
    return this.tenantsRepository.save(tenant);
  }
}
