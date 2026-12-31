import {
    EmailVerificationService,
    Public,
    SignInService,
} from "@nestjs/authentication";
import { Body, Controller, ForbiddenException, Post } from "@nestjs/common";
import { CredentialsService } from "./credentials.service";
import type { PublicUser } from "./credentials.service";
import { AdminAccountMailer } from "./admin-account.mailer";
import type { SignUpDto } from "@repo/types";

@Public()
@Controller('auth')
export class AuthController {
    constructor(
        private readonly credentialsService: CredentialsService,
        private readonly signInService: SignInService,
        private readonly emailVerificationService: EmailVerificationService,
        private readonly adminAccountMailer: AdminAccountMailer,
    ) {}

    @Post('register')
    async register(@Body() body: SignUpDto): Promise<PublicUser> {
        const user = await this.credentialsService.register(body.email, body.password, body.isAdmin ?? false);
        await this.signInService.signIn(user.id, {method: 'password'});
        await this.emailVerificationService.send(user);
        if (body.isAdmin === true)
            await this.adminAccountMailer.send(user.email);
        return user;
    }

    @Post('login')
    async login(@Body() body: SignUpDto): Promise<{ mfaRequired: boolean }> {
        const user = await this.credentialsService.verifyCredentials(body.email, body.password);
        const {session} = await this.signInService.signIn(user.id, {method: 'password'});
        if (!user.isVerified)
            throw new ForbiddenException("Email verification required");
        return { mfaRequired: session.mfa === 'pending'};
    }

}