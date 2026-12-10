import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPaymentForPaymentTable1783072398303 implements MigrationInterface {
    name = 'AddPaymentForPaymentTable1783072398303'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "payments" ADD "paymentFor" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "payments" DROP COLUMN "paymentFor"`);
    }

}
