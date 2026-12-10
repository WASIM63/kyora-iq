import { MigrationInterface, QueryRunner } from "typeorm";

export class AddBookingRefToPaymentTable1783057131749 implements MigrationInterface {
    name = 'AddBookingRefToPaymentTable1783057131749'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "FK_1ead3dc5d71db0ea822706e389d"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "REL_1ead3dc5d71db0ea822706e389"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP COLUMN "bookingId"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "payments" ADD "bookingId" uuid`);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "REL_1ead3dc5d71db0ea822706e389" UNIQUE ("bookingId")`);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "FK_1ead3dc5d71db0ea822706e389d" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
