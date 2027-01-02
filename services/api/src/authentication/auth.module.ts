import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { CredentialsService } from "./credentials.service";
import { SessionAuth } from "./session-auth.provider";
import { EmailVerificationMailer } from "./email-verification.mailer";
import { SessionsController } from "./sessions.controller";
import { EmailVerificationController } from "./email-verification.controller";
import { TypeOrmAuthenticationStore } from "./typeorm-authentication.store";
import { UsersModule } from "../users/users.module";
import { TypeOrmModule } from "@nestjs/typeorm";
import { EmailTokenEntity, SessionEntity } from "../common/entities/authentication.entity";

@Module({
    imports: [UsersModule, TypeOrmModule.forFeature([SessionEntity, EmailTokenEntity])],
    controllers: [AuthController, SessionsController, EmailVerificationController],
    providers: [
      CredentialsService, 
      SessionAuth, 
      EmailVerificationMailer, 
      TypeOrmAuthenticationStore
    ],
})
export class AuthModule {}