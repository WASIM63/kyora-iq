import { MigrationInterface, QueryRunner } from "typeorm";

export class AddMaxUseInProcodeTable1784111016789 implements MigrationInterface {
    name = 'AddMaxUseInProcodeTable1784111016789'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "promo_codes" ADD "maxUse" integer NOT NULL DEFAULT '1'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "promo_codes" DROP COLUMN "maxUse"`);
    }

}
