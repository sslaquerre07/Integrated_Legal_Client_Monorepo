import {
    BadRequestException,
    ConflictException,
    Controller,
    HttpCode,
    Post,
    Body,
} from "@nestjs/common";
import {
    Authenticate,
    CurrentUser,
    EmailVerificationService,
    Public,
} from "@nestjs/authentication";
import type { PublicUser } from "./credentials.service";
import { AllowInactiveUser } from "../common/decorators/allow-inactive-user.decorator";

@Controller("auth/email")
export class EmailVerificationController {
    constructor(
        private readonly emailVerificationService: EmailVerificationService,
    ) {}

    @Public()
    @Post("verify")
    @HttpCode(200)
    async verify(@Body("token") token: string) {
        const verified = await this.emailVerificationService.verify(token);
        if (!verified) {
            throw new BadRequestException("Invalid or expired link");
        }
        return { email: verified.email, emailVerified: true };
    }

    @AllowInactiveUser()
    @Authenticate()
    @Post("verification")
    @HttpCode(202)
    async resend(@CurrentUser() user: PublicUser): Promise<void> {
        if (user.isVerified) {
            throw new ConflictException("Email address already verified");
        }
        await this.emailVerificationService.send(user);
    }
}
