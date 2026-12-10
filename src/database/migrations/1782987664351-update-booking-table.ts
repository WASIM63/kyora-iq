import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateBookingTable1782987664351 implements MigrationInterface {
    name = 'UpdateBookingTable1782987664351'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "platformFee"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "tax"`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD "platformFeePercentage" integer`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD "taxPercentage" integer`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "taxPercentage"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "platformFeePercentage"`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD "tax" integer NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD "platformFee" integer NOT NULL`);
    }

}
