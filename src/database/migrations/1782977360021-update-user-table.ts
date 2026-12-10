import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateUserTable1782977360021 implements MigrationInterface {
    name = 'UpdateUserTable1782977360021'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "firebaseTokenId"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "firebaseUId" character varying`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "deviceType"`);
        await queryRunner.query(`CREATE TYPE "public"."users_devicetype_enum" AS ENUM('ios', 'android')`);
        await queryRunner.query(`ALTER TABLE "users" ADD "deviceType" "public"."users_devicetype_enum"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "deviceType"`);
        await queryRunner.query(`DROP TYPE "public"."users_devicetype_enum"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "deviceType" character varying`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "firebaseUId"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "firebaseTokenId" character varying`);
    }

}
