import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdatePlatformConfig1784030100384 implements MigrationInterface {
    name = 'UpdatePlatformConfig1784030100384'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "platform_config" ADD CONSTRAINT "UQ_e288d39f7103fdc2a057f96b62e" UNIQUE ("key")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "platform_config" DROP CONSTRAINT "UQ_e288d39f7103fdc2a057f96b62e"`);
    }
}