import { MigrationInterface, QueryRunner } from "typeorm";

export class AddBookingRefToPaymentTable1783071312867 implements MigrationInterface {
    name = 'AddBookingRefToPaymentTable1783071312867'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "payments" ADD "bookingId" uuid`);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "UQ_1ead3dc5d71db0ea822706e389d" UNIQUE ("bookingId")`);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "FK_1ead3dc5d71db0ea822706e389d" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "FK_1ead3dc5d71db0ea822706e389d"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "UQ_1ead3dc5d71db0ea822706e389d"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP COLUMN "bookingId"`);
    }

}
