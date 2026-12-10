import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateWorkshopTable1784021595517 implements MigrationInterface {
    name = 'UpdateWorkshopTable1784021595517'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "workshops" DROP COLUMN "status"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "workshops" ADD "status" character varying NOT NULL DEFAULT 'upcoming'`);
    }

}
