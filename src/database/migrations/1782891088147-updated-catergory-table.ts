import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdatedCatergoryTable1782891088147 implements MigrationInterface {
    name = 'UpdatedCatergoryTable1782891088147'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "categories" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "createdAt" TIMESTAMP(0) NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP(0) NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP(0), CONSTRAINT "UQ_8b0be371d28245da6e4f4b61878" UNIQUE ("name"), CONSTRAINT "PK_24dbc6126a28ff948da33e97d3b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "consultants_categories" ("consultantsId" uuid NOT NULL, "categoriesId" uuid NOT NULL, CONSTRAINT "PK_ce193098b8f53ed56d12473deda" PRIMARY KEY ("consultantsId", "categoriesId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_abfe5283e687cdb77f578c49ec" ON "consultants_categories" ("consultantsId") `);
        await queryRunner.query(`CREATE INDEX "IDX_47b5cbc8e0db3547c453b78ca3" ON "consultants_categories" ("categoriesId") `);
        await queryRunner.query(`ALTER TABLE "consultants_categories" ADD CONSTRAINT "FK_abfe5283e687cdb77f578c49ec0" FOREIGN KEY ("consultantsId") REFERENCES "consultants"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "consultants_categories" ADD CONSTRAINT "FK_47b5cbc8e0db3547c453b78ca33" FOREIGN KEY ("categoriesId") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "consultants_categories" DROP CONSTRAINT "FK_47b5cbc8e0db3547c453b78ca33"`);
        await queryRunner.query(`ALTER TABLE "consultants_categories" DROP CONSTRAINT "FK_abfe5283e687cdb77f578c49ec0"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_47b5cbc8e0db3547c453b78ca3"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_abfe5283e687cdb77f578c49ec"`);
        await queryRunner.query(`DROP TABLE "consultants_categories"`);
        await queryRunner.query(`DROP TABLE "categories"`);
    }

}
