import { Injectable } from "@nestjs/common";
import { User, UserWithPassword } from "../common/entities/user.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { ILike, Repository } from "typeorm";

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly repository: Repository<User>,
  ) {}

  async createUser(
    email: string,
    passwordHash: string | null,
  ) {
    const user = this.repository.create({
      email,
      passwordHash,
      isAdmin: false,
      isVerified: false,
    });
    return await this.repository.save(user);
  }

  async findById(id: string): Promise<User | null> {
    return await this.repository.findOneBy({ id });
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.repository.findOneBy({ email });
  }

  async findByEmailPrefix(email: string): Promise<User[]> {
    return await this.repository.find({
      where: { email: ILike(`${email}%`) },
    });
  }

  async findCredentials(email: string): Promise<UserWithPassword | null> {
    const user = await this.repository.findOneBy({ email });
    if (!user?.passwordHash) return null;

    return { ...user, passwordHash: user.passwordHash };
  }

  async updatePasswordHash(email: string, passwordHash: string): Promise<User> {
    const user = await this.repository.findOneByOrFail({ email });
    user.passwordHash = passwordHash;
    return await this.repository.save(user);
  }

  async markEmailVerified(userId: string, email: string): Promise<boolean> {
    const user = await this.repository.findOneBy({ id: userId, email });
    if (!user) return false;

    user.isVerified = true;
    await this.repository.save(user);
    return true;
  }
}