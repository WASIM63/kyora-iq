import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateAvatarToProfilePicture1784273690186 implements MigrationInterface {
    name = 'UpdateAvatarToProfilePicture1784273690186'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" RENAME COLUMN "avatar" TO "profilePicture"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" RENAME COLUMN "profilePicture" TO "avatar"`);
    }

}
