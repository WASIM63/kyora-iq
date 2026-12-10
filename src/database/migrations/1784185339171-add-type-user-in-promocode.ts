import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTypeUserInPromocode1784185339171 implements MigrationInterface {
    name = 'AddTypeUserInPromocode1784185339171'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "promo_codes" ADD "type" character varying NOT NULL DEFAULT 'general'`);
        await queryRunner.query(`ALTER TABLE "promo_codes" ADD "userId" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "promo_codes" DROP COLUMN "userId"`);
        await queryRunner.query(`ALTER TABLE "promo_codes" DROP COLUMN "type"`);
    }

}
