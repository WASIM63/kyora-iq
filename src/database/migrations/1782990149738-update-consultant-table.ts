import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateConsultantTable1782990149738 implements MigrationInterface {
    name = 'UpdateConsultantTable1782990149738'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "consultants" ALTER COLUMN "rate" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "consultants" ALTER COLUMN "rate" SET NOT NULL`);
    }
}
