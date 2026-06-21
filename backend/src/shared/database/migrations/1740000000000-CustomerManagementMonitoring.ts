import { MigrationInterface, QueryRunner } from 'typeorm';

export class CustomerManagementMonitoring1740000000000 implements MigrationInterface {
  name = 'CustomerManagementMonitoring1740000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "customer_criticality_enum" AS ENUM ('critical', 'high', 'medium', 'low')
    `);

    await queryRunner.query(`
      CREATE TYPE "service_window_enum" AS ENUM ('8x5', '12x5', '24x7', 'mixed', 'custom')
    `);

    await queryRunner.query(`
      CREATE TYPE "monitoring_integration_type_enum" AS ENUM ('veeam_vbr', 'veeam_one')
    `);

    await queryRunner.query(`
      CREATE TYPE "monitoring_status_enum" AS ENUM ('mock', 'configured', 'connected', 'failed', 'disabled')
    `);

    await queryRunner.query(`
      CREATE TABLE "customers" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "tenant_id" uuid NOT NULL,
        "name" character varying(160) NOT NULL,
        "segment" character varying(120),
        "criticality" "customer_criticality_enum" NOT NULL DEFAULT 'medium',
        "service_window" "service_window_enum" NOT NULL DEFAULT '8x5',
        "differentiated_service" boolean NOT NULL DEFAULT false,
        "has_service_catalog" boolean NOT NULL DEFAULT false,
        "has_priority_matrix" boolean NOT NULL DEFAULT false,
        "has_official_severity" boolean NOT NULL DEFAULT false,
        "monthly_reports" boolean NOT NULL DEFAULT false,
        "periodic_meetings" boolean NOT NULL DEFAULT false,
        "sla_measurement_method" character varying(240),
        "sla_validator" character varying(160),
        "metadata" jsonb NOT NULL DEFAULT '{}'::jsonb,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_customers_tenant_name" UNIQUE ("tenant_id", "name"),
        CONSTRAINT "PK_customers_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_customers_tenant" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "customer_contracts" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "customer_id" uuid NOT NULL,
        "name" character varying(160) NOT NULL,
        "service_scope" character varying(240),
        "start_date" date NOT NULL,
        "end_date" date,
        "has_penalty" boolean NOT NULL DEFAULT false,
        "penalty_notes" character varying(240),
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_customer_contracts_customer_name" UNIQUE ("customer_id", "name"),
        CONSTRAINT "PK_customer_contracts_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_customer_contracts_customer" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "customer_slas" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "customer_id" uuid NOT NULL,
        "contract_id" uuid,
        "severity" "customer_criticality_enum" NOT NULL,
        "service_type" character varying(120) NOT NULL,
        "response_minutes" integer,
        "resolution_minutes" integer,
        "rpo_minutes" integer,
        "rto_minutes" integer,
        "business_hours" "service_window_enum" NOT NULL DEFAULT '8x5',
        "is_sensitive" boolean NOT NULL DEFAULT false,
        "measurement_notes" character varying(240),
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_customer_slas_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_customer_slas_customer" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_customer_slas_contract" FOREIGN KEY ("contract_id") REFERENCES "customer_contracts"("id") ON DELETE SET NULL
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_customer_slas_customer_severity_service" ON "customer_slas" ("customer_id", "severity", "service_type")
    `);

    await queryRunner.query(`
      CREATE TABLE "critical_assets" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "customer_id" uuid NOT NULL,
        "name" character varying(160) NOT NULL,
        "asset_type" character varying(80) NOT NULL,
        "service_name" character varying(120) NOT NULL,
        "criticality" "customer_criticality_enum" NOT NULL DEFAULT 'medium',
        "rpo_minutes" integer,
        "rto_minutes" integer,
        "metadata" jsonb NOT NULL DEFAULT '{}'::jsonb,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_critical_assets_customer_name" UNIQUE ("customer_id", "name"),
        CONSTRAINT "PK_critical_assets_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_critical_assets_customer" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "customer_monitorings" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "tenant_id" uuid NOT NULL,
        "customer_id" uuid NOT NULL,
        "type" "monitoring_integration_type_enum" NOT NULL,
        "name" character varying(160) NOT NULL,
        "endpoint" character varying(260) NOT NULL,
        "api_version" character varying(40),
        "username" character varying(120),
        "credential_secret" text,
        "credential_preview" character varying(160),
        "status" "monitoring_status_enum" NOT NULL DEFAULT 'mock',
        "mock_mode" boolean NOT NULL DEFAULT true,
        "enabled" boolean NOT NULL DEFAULT true,
        "collection_interval_minutes" integer NOT NULL DEFAULT 30,
        "last_tested_at" TIMESTAMP,
        "last_sync_at" TIMESTAMP,
        "metadata" jsonb NOT NULL DEFAULT '{}'::jsonb,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_customer_monitorings_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_customer_monitorings_tenant" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_customer_monitorings_customer" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_customer_monitorings_tenant_customer_type" ON "customer_monitorings" ("tenant_id", "customer_id", "type")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_customer_monitorings_tenant_customer_type"`);
    await queryRunner.query(`DROP TABLE "customer_monitorings"`);
    await queryRunner.query(`DROP TABLE "critical_assets"`);
    await queryRunner.query(`DROP INDEX "IDX_customer_slas_customer_severity_service"`);
    await queryRunner.query(`DROP TABLE "customer_slas"`);
    await queryRunner.query(`DROP TABLE "customer_contracts"`);
    await queryRunner.query(`DROP TABLE "customers"`);
    await queryRunner.query(`DROP TYPE "monitoring_status_enum"`);
    await queryRunner.query(`DROP TYPE "monitoring_integration_type_enum"`);
    await queryRunner.query(`DROP TYPE "service_window_enum"`);
    await queryRunner.query(`DROP TYPE "customer_criticality_enum"`);
  }
}
