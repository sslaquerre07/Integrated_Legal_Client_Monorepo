import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateAuthEntities1798673528908 implements MigrationInterface {
    name = 'CreateAuthEntities1798673528908'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."sessions_user_id_idx"`);
        await queryRunner.query(`ALTER TABLE "sessions" DROP COLUMN "user_id"`);
        await queryRunner.query(`ALTER TABLE "sessions" ADD "user_id" uuid NOT NULL`);
        await queryRunner.query(`DROP INDEX "public"."email_tokens_user_id_purpose_idx"`);
        await queryRunner.query(`ALTER TABLE "email_tokens" DROP COLUMN "user_id"`);
        await queryRunner.query(`ALTER TABLE "email_tokens" ADD "user_id" uuid NOT NULL`);
        await queryRunner.query(`CREATE INDEX "sessions_user_id_idx" ON "sessions"  ("user_id") `);
        await queryRunner.query(`CREATE INDEX "email_tokens_user_id_purpose_idx" ON "email_tokens"  ("user_id", "purpose") `);
        await queryRunner.query(`ALTER TABLE "sessions" ADD CONSTRAINT "FK_085d540d9f418cfbdc7bd55bb19" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "email_tokens" ADD CONSTRAINT "FK_018295f41628791c301bfe8b625" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "email_tokens" DROP CONSTRAINT "FK_018295f41628791c301bfe8b625"`);
        await queryRunner.query(`ALTER TABLE "sessions" DROP CONSTRAINT "FK_085d540d9f418cfbdc7bd55bb19"`);
        await queryRunner.query(`DROP INDEX "public"."email_tokens_user_id_purpose_idx"`);
        await queryRunner.query(`DROP INDEX "public"."sessions_user_id_idx"`);
        await queryRunner.query(`ALTER TABLE "email_tokens" DROP COLUMN "user_id"`);
        await queryRunner.query(`ALTER TABLE "email_tokens" ADD "user_id" text NOT NULL`);
        await queryRunner.query(`CREATE INDEX "email_tokens_user_id_purpose_idx" ON "email_tokens" USING btree ("purpose", "user_id") `);
        await queryRunner.query(`ALTER TABLE "sessions" DROP COLUMN "user_id"`);
        await queryRunner.query(`ALTER TABLE "sessions" ADD "user_id" text NOT NULL`);
        await queryRunner.query(`CREATE INDEX "sessions_user_id_idx" ON "sessions" USING btree ("user_id") `);
    }

}
