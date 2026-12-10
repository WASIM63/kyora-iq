import { MigrationInterface, QueryRunner } from "typeorm";

export class AddStripePaymentIdInPaymentTable1784713713608 implements MigrationInterface {
    name = 'AddStripePaymentIdInPaymentTable1784713713608'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "payments" ADD "stripePaymentIntentId" character varying`);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "UQ_57059f281caef51ef1c15adaf35" UNIQUE ("stripePaymentIntentId")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "UQ_57059f281caef51ef1c15adaf35"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP COLUMN "stripePaymentIntentId"`);
    }

}
