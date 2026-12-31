import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { UsersService } from "./users.service";
import { PasswordHasher } from "@nestjs/authentication";
import type { User } from "../common/entities/user.entity";

export type PublicUser = Pick<User, "id" | "email" | "isAdmin" | "isVerified">;

@Injectable()
export class CredentialsService {
    constructor(
        private readonly usersService: UsersService,
        private readonly passwordHasher: PasswordHasher,
    ) {}

    async register(email: string, password: string, isAdmin: boolean = false) {
        if (await this.usersService.findByEmail(email)) 
            throw new ConflictException("User already exists");

        // At this point the email address is not verified
        const user = await this.usersService.createUser(email, await this.passwordHasher.hash(password), isAdmin);
        return this.toPublicUser(user);
    }

    async verifyCredentials(email: string, password: string) {
        const foundUser = await this.usersService.findCredentials(email);
        const valid = await this.passwordHasher.verify(password, foundUser?.passwordHash);
        if (!valid || !foundUser) throw new UnauthorizedException("Invalid credentials");

        // Checks hash cost, and if it is lower than the current cost, rehashes the password and updates the user record
        if(this.passwordHasher.needsRehash(foundUser.passwordHash)) {
            const newHash = await this.passwordHasher.hash(password);
            await this.usersService.updatePasswordHash(email, newHash);
        }

        return this.toPublicUser(foundUser);
    }

    private toPublicUser(user: User): PublicUser {
        return {
            id: user.id,
            email: user.email,
            isAdmin: user.isAdmin,
            isVerified: user.isVerified,
        };
    }
}