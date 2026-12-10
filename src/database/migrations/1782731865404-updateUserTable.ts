import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateUserTable1782731865404 implements MigrationInterface {
    name = 'UpdateUserTable1782731865404'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "provider" character varying NOT NULL DEFAULT 'email'`);
        await queryRunner.query(`ALTER TABLE "users" ADD "firebaseTokenId" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "deviceType" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "deviceType"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "firebaseTokenId"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "provider"`);
    }

}
