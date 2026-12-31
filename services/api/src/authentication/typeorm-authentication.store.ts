import { Injectable } from '@nestjs/common';
import {
  AuthenticationStorage,
  type EmailTokenPurpose,
  type EmailTokenRecord,
  type EmailTokenStore,
  type SessionRecord,
  type SessionStore,
} from '@nestjs/authentication';
import {
  DataSource,
  LessThan,
  LessThanOrEqual,
  type EntityTarget,
  type FindOptionsWhere,
  type ObjectLiteral,
} from 'typeorm';
import {
  EmailTokenEntity,
  SessionEntity,
  type Json,
} from '../common/entities/authentication.entity';
import { InjectDataSource } from '@nestjs/typeorm';

@Injectable()
export class TypeOrmAuthenticationStore implements SessionStore, EmailTokenStore {
  protected readonly maxPending = 1_000;

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({
      sessions: this,
      emailTokens: this,
    });
  }

  private get manager() {
    return this.dataSource.manager;
  }

  async getSession(id: string): Promise<SessionRecord | undefined> {
    const row = await this.manager.findOneBy(SessionEntity, { id });
    return row ? withoutNulls(row) : undefined;
  }

  async createSession(record: SessionRecord): Promise<void> {
    const metadata = (record.metadata ?? null) as Record<string, Json> | null;
    // Wrapping this in a transaction ensures if the delete fails, the insert fails as well
    await this.manager.transaction(async (manager) => {
      await manager.insert(SessionEntity, {
        ...record,
        mfa: record.mfa ?? null,
        metadata,
      });
      await manager.delete(SessionEntity, {
        expiresAt: LessThanOrEqual(record.createdAt),
      });
    });
  }

  async touchSession(id: string, lastActiveAt: Date): Promise<void> {
    await this.manager.update(
      SessionEntity,
      { id, lastActiveAt: LessThan(lastActiveAt) },
      { lastActiveAt },
    );
  }

  async deleteSession(id: string): Promise<boolean> {
    const { affected } = await this.manager.delete(SessionEntity, { id });
    return (affected ?? 0) > 0;
  }

  async listUserSessions(userId: string): Promise<SessionRecord[]> {
    const rows = await this.manager.findBy(SessionEntity, { userId });
    return rows.map(withoutNulls);
  }

  async deleteUserSessions(userId: string): Promise<void> {
    await this.manager.delete(SessionEntity, { userId });
  }

  async saveEmailToken(record: EmailTokenRecord): Promise<void> {
    await this.manager.insert(EmailTokenEntity, {
      ...record,
      fingerprint: record.fingerprint ?? null,
    });
    await this.trim(EmailTokenEntity, record.createdAt);
  }

  async consumeEmailToken(
    id: string,
    purpose: EmailTokenPurpose,
  ): Promise<EmailTokenRecord | undefined> {
    const [row] = await this.deleteReturning(EmailTokenEntity, { id, purpose });
    return row ? withoutNulls(row) : undefined;
  }

  async deleteUserEmailTokens(
    userId: string,
    purpose: EmailTokenPurpose,
  ): Promise<void> {
    await this.manager.delete(EmailTokenEntity, { userId, purpose });
  }

  private async deleteReturning<T extends ObjectLiteral>(
    entity: EntityTarget<T>,
    where: FindOptionsWhere<T>,
  ): Promise<T[]> {
    const { raw } = await this.manager
      .createQueryBuilder()
      .delete()
      .from(entity)
      .where(where)
      .returning('*')
      .execute();
    const columns = this.dataSource.getMetadata(entity).columns;
    return (raw as Record<string, unknown>[]).map(
      (row) =>
        Object.fromEntries(
          columns.map((column) => [
            column.propertyName,
            row[column.databaseName],
          ]),
        ) as T,
    );
  }

  private async trim<T extends { expiresAt: Date }>(
    entity: EntityTarget<T>,
    now: Date,
  ): Promise<void> {
    await this.manager.delete(entity, {
      expiresAt: LessThanOrEqual(now),
    } as FindOptionsWhere<T>);
    const [cutoff] = await this.manager.find(entity, {
      select: { expiresAt: true } as never,
      order: { expiresAt: 'DESC' } as never,
      skip: this.maxPending,
      take: 1,
    });
    if (cutoff) {
      await this.manager.delete(entity, {
        expiresAt: LessThanOrEqual(cutoff.expiresAt),
      } as FindOptionsWhere<T>);
    }
  }
}

type WithoutNulls<T> = {
  [K in keyof T as null extends T[K] ? never : K]: T[K];
} & {
  [K in keyof T as null extends T[K] ? K : never]?: Exclude<T[K], null>;
};

function withoutNulls<T extends object>(row: T): WithoutNulls<T> {
  return Object.fromEntries(
    Object.entries(row).filter(([, value]) => value !== null),
  ) as WithoutNulls<T>;
}
