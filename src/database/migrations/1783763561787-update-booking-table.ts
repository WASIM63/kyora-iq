import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateBookingTable1783763561787 implements MigrationInterface {
    name = 'UpdateBookingTable1783763561787'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "clientPlatformFeePercentage"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "consultantPlatformFeePercentage"`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD "platformFeePercentage" integer`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD "totalAmount" integer`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD "discountAmount" integer NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD "finalAmount" integer`);
        await queryRunner.query(`ALTER TABLE "bookings" ALTER COLUMN "taxPercentage" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "bookings" ALTER COLUMN "taxPercentage" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "finalAmount"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "discountAmount"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "totalAmount"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "platformFeePercentage"`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD "consultantPlatformFeePercentage" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD "clientPlatformFeePercentage" integer NOT NULL`);
    }

}
