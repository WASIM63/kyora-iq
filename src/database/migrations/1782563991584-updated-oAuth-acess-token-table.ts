import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdatedOAuthAcessTokenTable1782563991584 implements MigrationInterface {
    name = 'UpdatedOAuthAcessTokenTable1782563991584'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "oauth_access_tokens" DROP CONSTRAINT "FK_7234a36d8e49a1fa85095328845"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_27e87c90a69a2a19f58085b36b"`);
        await queryRunner.query(`ALTER TABLE "oauth_access_tokens" DROP COLUMN "revokedAt"`);
        await queryRunner.query(`ALTER TABLE "oauth_access_tokens" DROP CONSTRAINT "PK_5956b59ddf50246f933275699e3"`);
        await queryRunner.query(`ALTER TABLE "oauth_access_tokens" DROP COLUMN "id"`);
        await queryRunner.query(`ALTER TABLE "oauth_access_tokens" ADD "id" SERIAL NOT NULL`);
        await queryRunner.query(`ALTER TABLE "oauth_access_tokens" ADD CONSTRAINT "PK_5956b59ddf50246f933275699e3" PRIMARY KEY ("id")`);
        await queryRunner.query(`ALTER TABLE "oauth_access_tokens" DROP COLUMN "userId"`);
        await queryRunner.query(`ALTER TABLE "oauth_access_tokens" ADD "userId" character varying NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "oauth_access_tokens" DROP COLUMN "userId"`);
        await queryRunner.query(`ALTER TABLE "oauth_access_tokens" ADD "userId" uuid`);
        await queryRunner.query(`ALTER TABLE "oauth_access_tokens" DROP CONSTRAINT "PK_5956b59ddf50246f933275699e3"`);
        await queryRunner.query(`ALTER TABLE "oauth_access_tokens" DROP COLUMN "id"`);
        await queryRunner.query(`ALTER TABLE "oauth_access_tokens" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`);
        await queryRunner.query(`ALTER TABLE "oauth_access_tokens" ADD CONSTRAINT "PK_5956b59ddf50246f933275699e3" PRIMARY KEY ("id")`);
        await queryRunner.query(`ALTER TABLE "oauth_access_tokens" ADD "revokedAt" TIMESTAMP`);
        await queryRunner.query(`CREATE INDEX "IDX_27e87c90a69a2a19f58085b36b" ON "oauth_access_tokens" ("tokenId") `);
        await queryRunner.query(`ALTER TABLE "oauth_access_tokens" ADD CONSTRAINT "FK_7234a36d8e49a1fa85095328845" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
