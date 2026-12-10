import { MigrationInterface, QueryRunner } from "typeorm";

export class MakePhoneNumberNullableInUser1782565822044 implements MigrationInterface {
    name = 'MakePhoneNumberNullableInUser1782565822044'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "phoneNumber" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "phoneNumber" SET NOT NULL`);
    }

}
