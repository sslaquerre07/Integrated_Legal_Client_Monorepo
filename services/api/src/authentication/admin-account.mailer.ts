import { Injectable } from "@nestjs/common";
import { Mailer, type Mailable } from "@nestjs/mail";

interface AdminAccountCreatedData {
    email: string;
}

@Injectable()
export class AdminAccountCreatedMail implements Mailable<AdminAccountCreatedData> {
    render({ email }: AdminAccountCreatedData) {
        return {
            subject: "New admin account created",
            template: "admin-account-created",
            context: { email },
        };
    }
}

@Injectable()
export class AdminAccountMailer {
    constructor(private readonly mailer: Mailer) {}

    async send(email: string): Promise<void> {
        await this.mailer.send(AdminAccountCreatedMail, {
            to: "test@gmail.com",
            data: { email },
        });
    }
}
