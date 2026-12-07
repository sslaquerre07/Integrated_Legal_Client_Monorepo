import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateProjects1796659668596 implements MigrationInterface {
  name = "CreateProjects1796659668596";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "projects" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(255) NOT NULL, "is_archived" boolean NOT NULL DEFAULT false, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_6271df0a7aed1d6c0691ce6ac50" PRIMARY KEY ("id"))`,
    );
    const [{ id: defaultProjectId }] = await queryRunner.query(
      `INSERT INTO "projects" ("name") VALUES ($1) RETURNING "id"`,
      ["Default project"],
    );

    await queryRunner.query(`ALTER TABLE "nodes" ADD "project_id" uuid`);
    await queryRunner.query(
      `UPDATE "nodes" SET "project_id" = $1`,
      [defaultProjectId],
    );
    await queryRunner.query(
      `ALTER TABLE "nodes" ALTER COLUMN "project_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "nodes" ADD CONSTRAINT "FK_8c18b753688ef7a684395df856e" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "nodes" DROP CONSTRAINT "FK_8c18b753688ef7a684395df856e"`,
    );
    await queryRunner.query(`ALTER TABLE "nodes" DROP COLUMN "project_id"`);
    await queryRunner.query(`DROP TABLE "projects"`);
  }
}
