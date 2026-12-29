import { Controller, Get, Query } from "@nestjs/common";
import type { PublicUserSearchResult, UserSearchDto } from "@repo/types";
import { UsersService } from "./users.service";

@Controller("users")
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    @Get("search")
    async search(@Query() query: UserSearchDto): Promise<PublicUserSearchResult[]> {
        const users = await this.usersService.findByEmailPrefix(query.email);
        return users.map(({ id, email }) => ({ id, email }));
    }
}
