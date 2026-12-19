import {
    CurrentUser,
    EmailVerificationService,
    Public,
    SignInService,
} from "@nestjs/authentication";
import { BadRequestException, Body, Controller, Post } from "@nestjs/common";
import { CredentialsService } from "./credentials.service";
import type { PublicUser } from "./credentials.service";
import type { SignUpDto } from "@repo/types";

@Public()
@Controller('auth')
export class AuthController {
    constructor(
        private readonly credentialsService: CredentialsService,
        private readonly signInService: SignInService,
        private readonly emailVerificationService: EmailVerificationService,
    ) {}

    @Post('register')
    async register(@Body() body: SignUpDto): Promise<PublicUser> {
        const user = await this.credentialsService.register(body.email, body.password);
        await this.signInService.signIn(user.id, {method: 'password'});
        await this.emailVerificationService.send(user);
        return user;
    }
    @Post('login')
    async login(@Body() body: SignUpDto): Promise<{ mfaRequired: boolean }> {
        const user = await this.credentialsService.verifyCredentials(body.email, body.password);
        const {session} = await this.signInService.signIn(user.id, {method: 'password'});
        return { mfaRequired: session.mfa === 'pending'};
    }

    @Post('verify-email')
    async verifyEmail(@Body() body: { token: string }) {
        const success = await this.emailVerificationService.verify(body.token);
        if (!success) 
            throw new BadRequestException('Invalid or expired verification token');
        return success;
    }
    @Post('resend-verification-email')
    async resend(@CurrentUser() user: PublicUser): Promise<void> {
        if (user.isActive)
            throw new BadRequestException('Email is already verified');
        
        await this.emailVerificationService.send(user);
    }
}