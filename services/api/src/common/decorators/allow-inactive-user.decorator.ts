import { SetMetadata } from "@nestjs/common";

export const ALLOW_INACTIVE_USER_KEY = "allowInactiveUser";

export const AllowInactiveUser = () => SetMetadata(ALLOW_INACTIVE_USER_KEY, true);
