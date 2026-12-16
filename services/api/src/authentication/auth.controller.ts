import { Public, SignInService } from "@nestjs/authentication";
import { Body, Controller, Post } from "@nestjs/common";
import { CredentialsService } from "./credentials.service";
import type { PublicUser } from "./credentials.service";
import type { SignUpDto } from "@repo/types";

@Public()
@Controller('auth')
export class AuthController {
    constructor(
        private readonly credentialsService: CredentialsService,
        private readonly signInService: SignInService,
    ) {}

    @Post('register')
    async register(@Body() body: SignUpDto): Promise<PublicUser> {
        const user = await this.credentialsService.register(body.email, body.password);
        await this.signInService.signIn(user.id, {method: 'password'});
        return user;
    }

    @Post('login')
    async login(@Body() body: SignUpDto): Promise<{ mfaRequired: boolean }> {
        const user = await this.credentialsService.verifyCredentials(body.email, body.password);
        const {session} = await this.signInService.signIn(user.id, {method: 'password'});
        return { mfaRequired: session.mfa === 'pending'};
    }
}