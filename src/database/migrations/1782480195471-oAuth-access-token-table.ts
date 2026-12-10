import { MigrationInterface, QueryRunner } from 'typeorm';

export class OAuthAccessTokenTable1782480195471 implements MigrationInterface {
  name = 'OAuthAccessTokenTable1782480195471';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "oauth_access_tokens" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tokenId" character varying NOT NULL, "expiresAt" TIMESTAMP NOT NULL, "revokedAt" TIMESTAMP, "revoked" boolean NOT NULL DEFAULT false, "createdAt" TIMESTAMP(0) NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP(0) NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP(0), "userId" uuid, CONSTRAINT "PK_5956b59ddf50246f933275699e3" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_27e87c90a69a2a19f58085b36b" ON "oauth_access_tokens" ("tokenId") `,
    );
    await queryRunner.query(
      `ALTER TABLE "oauth_access_tokens" ADD CONSTRAINT "FK_7234a36d8e49a1fa85095328845" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "oauth_access_tokens" DROP CONSTRAINT "FK_7234a36d8e49a1fa85095328845"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_27e87c90a69a2a19f58085b36b"`,
    );
    await queryRunner.query(`DROP TABLE "oauth_access_tokens"`);
  }
}
