import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, ForbiddenException } from "@nestjs/common";
import { Reflector } from '@nestjs/core';
import { UsersService } from "../../authentication/users.service";
import { ALLOW_INACTIVE_USER_KEY } from "../decorators/allow-inactive-user.decorator";

const AUTHENTICATION_PUBLIC = Symbol.for('@nestjs/authentication:public');

@Injectable()
export class ActiveUserGuard implements CanActivate {
    constructor(
        private readonly reflector: Reflector,
        private readonly usersService: UsersService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const isPublic = this.reflector.getAllAndOverride<boolean>(
            AUTHENTICATION_PUBLIC,
            [context.getHandler(), context.getClass()],
        );
        if (isPublic) return true;

        const allowInactive = this.reflector.getAllAndOverride<boolean>(
            ALLOW_INACTIVE_USER_KEY,
            [context.getHandler(), context.getClass()],
        );
        if (allowInactive) {
            if (!context.switchToHttp().getRequest().user?.id)
                throw new UnauthorizedException();
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const authUser = request.user;
        if (!authUser?.id)
            throw new UnauthorizedException();

        const user = await this.usersService.findById(authUser.id);
        if (!user)
            throw new UnauthorizedException();
        if (!user.isVerified)
            throw new ForbiddenException("Please verify your email address to perform this action");

        return true;
    }
}