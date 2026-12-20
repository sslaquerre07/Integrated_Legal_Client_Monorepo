import {
    CurrentSession,
    CurrentUser,
    Public,
    SessionService,
    SignInService,
    type SessionRecord,
} from "@nestjs/authentication";
import {
    Controller,
    Get,
    HttpCode,
    Post,
    UnauthorizedException,
} from "@nestjs/common";

@Controller("auth")
export class SessionsController {
    constructor(
        private readonly sessionService: SessionService,
        private readonly signInService: SignInService,
    ) {}

    @Get("sessions")
    async list(
        @CurrentUser("id") userId: string,
        @CurrentSession() current: SessionRecord,
    ) {
        const sessions = await this.sessionService.list(userId);
        return sessions.map(({ id, createdAt, lastActiveAt, metadata }) => ({
            id,
            createdAt,
            lastActiveAt,
            userAgent: metadata?.userAgent ?? null,
            current: id === current.id,
        }));
    }

    @Public()
    @Post("sign-out")
    @HttpCode(204)
    async signOut(): Promise<void> {
        if (!(await this.signInService.signOut())) {
            throw new UnauthorizedException();
        }
    }
}
