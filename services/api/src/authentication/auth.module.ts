import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { User } from "../entities/user.entity";
import { AuthController } from "./auth.controller";
import { CredentialsService } from "./credentials.service";
import { UsersService } from "./users.service";
import { SessionAuth } from "./session-auth.provider";

@Module({
    imports: [TypeOrmModule.forFeature([User])],
    controllers: [AuthController],
    providers: [UsersService, CredentialsService, SessionAuth],
})
export class AuthModule {}