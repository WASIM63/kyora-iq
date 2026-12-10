import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdatedUserTable1782563916895 implements MigrationInterface {
    name = 'UpdatedUserTable1782563916895'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_e621f267079194e5428e19af2f"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "firebaseUid"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "isEmailVerified" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "password" SET NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "password" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "isEmailVerified"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "firebaseUid" character varying`);
        await queryRunner.query(`CREATE INDEX "IDX_e621f267079194e5428e19af2f" ON "users" ("firebaseUid") `);
    }

}
