import { Injectable } from "@nestjs/common";
import { AuthenticationRegistry, SessionCookieProvider, type SessionRecord } from '@nestjs/authentication';
import { User } from "../common/entities/user.entity";
import { UsersService } from "../users/users.service";

@Injectable()
export class SessionAuth extends SessionCookieProvider<User> {
    constructor(
        private readonly usersService: UsersService,
        registry: AuthenticationRegistry,
    ) {
        super();
        registry.registerProvider(this);
    }

    validate(session: SessionRecord) {
        return this.usersService.findById(session.userId);
    }
}