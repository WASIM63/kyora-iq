import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdatedServiceCatergoryTable1782881006599 implements MigrationInterface {
    name = 'UpdatedServiceCatergoryTable1782881006599'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "service_categories" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "createdAt" TIMESTAMP(0) NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP(0) NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP(0), CONSTRAINT "UQ_7ef2e28b495d09a4eb28997c653" UNIQUE ("name"), CONSTRAINT "PK_fe4da5476c4ffe5aa2d3524ae68" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "consultants_serviceCategories" ("consultantsId" uuid NOT NULL, "serviceCategoriesId" uuid NOT NULL, CONSTRAINT "PK_3f0b7262a304ea4069227951de2" PRIMARY KEY ("consultantsId", "serviceCategoriesId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_fd6f2f4a51ad1dce84cd99e5f7" ON "consultants_serviceCategories" ("consultantsId") `);
        await queryRunner.query(`CREATE INDEX "IDX_ac8b7767cb24884de71d2b1fe7" ON "consultants_serviceCategories" ("serviceCategoriesId") `);
        await queryRunner.query(`ALTER TABLE "skills" ADD CONSTRAINT "UQ_81f05095507fd84aa2769b4a522" UNIQUE ("name")`);
        await queryRunner.query(`ALTER TABLE "consultants" ALTER COLUMN "status" SET DEFAULT 'pending'`);
        await queryRunner.query(`ALTER TABLE "consultants_serviceCategories" ADD CONSTRAINT "FK_fd6f2f4a51ad1dce84cd99e5f72" FOREIGN KEY ("consultantsId") REFERENCES "consultants"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "consultants_serviceCategories" ADD CONSTRAINT "FK_ac8b7767cb24884de71d2b1fe78" FOREIGN KEY ("serviceCategoriesId") REFERENCES "service_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "consultants_serviceCategories" DROP CONSTRAINT "FK_ac8b7767cb24884de71d2b1fe78"`);
        await queryRunner.query(`ALTER TABLE "consultants_serviceCategories" DROP CONSTRAINT "FK_fd6f2f4a51ad1dce84cd99e5f72"`);
        await queryRunner.query(`ALTER TABLE "consultants" ALTER COLUMN "status" SET DEFAULT 'active'`);
        await queryRunner.query(`ALTER TABLE "skills" DROP CONSTRAINT "UQ_81f05095507fd84aa2769b4a522"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_ac8b7767cb24884de71d2b1fe7"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_fd6f2f4a51ad1dce84cd99e5f7"`);
        await queryRunner.query(`DROP TABLE "consultants_serviceCategories"`);
        await queryRunner.query(`DROP TABLE "service_categories"`);
    }

}
