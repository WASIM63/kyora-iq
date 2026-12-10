import { MigrationInterface, QueryRunner } from "typeorm";

export class AddStripeSessionIdInPaymentTable1784701785076 implements MigrationInterface {
    name = 'AddStripeSessionIdInPaymentTable1784701785076'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "payments" ADD "stripeSessionId" character varying`);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "UQ_a28176322ae1df51730ffa1d8ba" UNIQUE ("stripeSessionId")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "UQ_a28176322ae1df51730ffa1d8ba"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP COLUMN "stripeSessionId"`);
    }

}
