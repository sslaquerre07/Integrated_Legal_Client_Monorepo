import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateProjectJoinTable1798146342793 implements MigrationInterface {
    name = 'CreateProjectJoinTable1798146342793'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "user_permissions" ("user_id" uuid NOT NULL, "project_id" uuid NOT NULL, "grantedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_bd94ffd62385b15d9b695b4c559" PRIMARY KEY ("user_id", "project_id"))`);
        await queryRunner.query(`ALTER TABLE "user_permissions" ADD CONSTRAINT "FK_3495bd31f1862d02931e8e8d2e8" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_permissions" ADD CONSTRAINT "FK_77a9aa95b638bdd4b472f1f88bc" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_permissions" DROP CONSTRAINT "FK_77a9aa95b638bdd4b472f1f88bc"`);
        await queryRunner.query(`ALTER TABLE "user_permissions" DROP CONSTRAINT "FK_3495bd31f1862d02931e8e8d2e8"`);
        await queryRunner.query(`DROP TABLE "user_permissions"`);
    }

}
