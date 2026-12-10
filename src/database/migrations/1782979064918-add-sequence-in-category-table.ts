import { MigrationInterface, QueryRunner } from "typeorm";

export class AddSequenceInCategoryTable1782979064918 implements MigrationInterface {
    name = 'AddSequenceInCategoryTable1782979064918'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "categories" ADD "sequence" SERIAL NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "categories" DROP COLUMN "sequence"`);
    }

}
