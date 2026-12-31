import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { User } from "../common/entities/user.entity";
import { AuthController } from "./auth.controller";
import { CredentialsService } from "./credentials.service";
import { UsersService } from "./users.service";
import { SessionAuth } from "./session-auth.provider";
import { EmailVerificationMailer } from "./email-verification.mailer";
import { SessionsController } from "./sessions.controller";
import { EmailVerificationController } from "./email-verification.controller";
import { AdminAccountMailer } from "./admin-account.mailer";

@Module({
    imports: [TypeOrmModule.forFeature([User])],
    controllers: [AuthController, SessionsController, EmailVerificationController],
    providers: [UsersService, CredentialsService, SessionAuth, EmailVerificationMailer, AdminAccountMailer],
    exports: [UsersService],
})
export class AuthModule {}