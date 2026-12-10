import { MigrationInterface, QueryRunner } from 'typeorm';

export class UsersTable1782480135977 implements MigrationInterface {
  name = 'UsersTable1782480135977';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "phoneNumber" character varying NOT NULL, "firebaseUid" character varying, "email" character varying NOT NULL, "avatar" character varying, "password" character varying, "role" character varying NOT NULL DEFAULT 'client', "status" character varying NOT NULL DEFAULT 'active', "createdAt" TIMESTAMP(0) NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP(0) NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP(0), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_e621f267079194e5428e19af2f" ON "users" ("firebaseUid") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."IDX_e621f267079194e5428e19af2f"`,
    );
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
