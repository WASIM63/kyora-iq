import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdatePlatformConfigTable1784035282443 implements MigrationInterface {
    name = 'UpdatePlatformConfigTable1784035282443'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "platform_config" DROP COLUMN "value"`);
        await queryRunner.query(`ALTER TABLE "platform_config" ADD "value" integer NOT NULL DEFAULT '0'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "platform_config" DROP COLUMN "value"`);
        await queryRunner.query(`ALTER TABLE "platform_config" ADD "value" numeric(10,2) NOT NULL DEFAULT '0'`);
    }

}
