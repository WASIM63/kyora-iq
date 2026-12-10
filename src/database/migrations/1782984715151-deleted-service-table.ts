import { MigrationInterface, QueryRunner } from "typeorm";

export class DeletedServiceTable1782984715151 implements MigrationInterface {
    name = 'DeletedServiceTable1782984715151'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "consultants" ADD "services" text NOT NULL DEFAULT ''`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "consultants" DROP COLUMN "services"`);
    }

}
