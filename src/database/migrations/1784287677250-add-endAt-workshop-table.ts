import { MigrationInterface, QueryRunner } from "typeorm";

export class AddEndAtWorkshopTable1784287677250 implements MigrationInterface {
    name = 'AddEndAtWorkshopTable1784287677250'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "workshops" ADD "endAt" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "workshops" DROP COLUMN "endAt"`);
    }

}
