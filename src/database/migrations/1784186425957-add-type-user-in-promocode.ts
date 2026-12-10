import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTypeUserInPromocode1784186425957 implements MigrationInterface {
    name = 'AddTypeUserInPromocode1784186425957'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "promo_codes" DROP COLUMN "userId"`);
        await queryRunner.query(`ALTER TABLE "promo_codes" ADD "userId" uuid`);
        await queryRunner.query(`ALTER TABLE "promo_codes" ADD CONSTRAINT "UQ_65fd6a1117efabdeb4866f4bc57" UNIQUE ("userId")`);
        await queryRunner.query(`ALTER TABLE "promo_codes" ADD CONSTRAINT "FK_65fd6a1117efabdeb4866f4bc57" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "promo_codes" DROP CONSTRAINT "FK_65fd6a1117efabdeb4866f4bc57"`);
        await queryRunner.query(`ALTER TABLE "promo_codes" DROP CONSTRAINT "UQ_65fd6a1117efabdeb4866f4bc57"`);
        await queryRunner.query(`ALTER TABLE "promo_codes" DROP COLUMN "userId"`);
        await queryRunner.query(`ALTER TABLE "promo_codes" ADD "userId" character varying`);
    }

}
