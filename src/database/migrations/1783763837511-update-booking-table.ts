import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateBookingTable1783763837511 implements MigrationInterface {
    name = 'UpdateBookingTable1783763837511'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "platformFeePercentage"`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD "clientPlatformFeePercentage" integer`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD "consultantPlatformFeePercentage" integer`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "consultantPlatformFeePercentage"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "clientPlatformFeePercentage"`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD "platformFeePercentage" integer`);
    }

}
