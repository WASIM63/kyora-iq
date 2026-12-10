import { MigrationInterface, QueryRunner } from "typeorm";

export class AddBookingRefToPaymentTable1783070445587 implements MigrationInterface {
    name = 'AddBookingRefToPaymentTable1783070445587'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "bookings" ADD "paymentId" uuid`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD CONSTRAINT "UQ_b6e3240be778554ea319f316841" UNIQUE ("paymentId")`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD CONSTRAINT "FK_b6e3240be778554ea319f316841" FOREIGN KEY ("paymentId") REFERENCES "payments"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "bookings" DROP CONSTRAINT "FK_b6e3240be778554ea319f316841"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP CONSTRAINT "UQ_b6e3240be778554ea319f316841"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "paymentId"`);
    }

}
