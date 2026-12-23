import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";
import { Exclude } from 'class-transformer';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Index({ unique: true })
    @Column({ type: 'varchar', length: 320, name: 'email' })
    email!: string;

    @Column({ type: 'boolean', name: 'is_admin', default: false })
    isAdmin!: boolean;

    @Column({ type: 'boolean', name: 'is_verified', default: false })
    isVerified!: boolean;

    @Exclude()
    @Column({ type: 'text', name: 'password_hash', nullable: true })
    passwordHash!: string | null;
}

export type UserWithPassword = User & { passwordHash: string };