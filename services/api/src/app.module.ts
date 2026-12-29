import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { NodesModule } from './nodes/nodes.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ItemNode } from './common/entities/node.entity';
import { Project } from './common/entities/project.entity';
import { Version } from './common/entities/version.entity';
import { Comment } from './common/entities/comment.entity';
import { CommentsModule } from './comments/comments.modules';
import { getDatabaseConfig } from './database.config';
import { ProjectModule } from './projects/project.module';
import { StorageModule } from './storage/storage.module';
import { User } from './common/entities/user.entity';
import { UserPermission } from './common/entities/user-permissions.entity';
import { AuthModule } from './authentication/auth.module';
import { ProjectPermissionsModule } from './project-permissions/project-permissions.module';
import { AuthenticationGuard, AuthenticationModule } from '@nestjs/authentication';
import { FileTemplateEngine, LogMailTransport, MailModule } from '@nestjs/mail';
import { join } from 'node:path';
import { ActiveUserGuard } from './common/guards/active-user.guard';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        return {
          ...getDatabaseConfig((name) => configService.get<string>(name)),
          entities: [ItemNode, Project, Version, Comment, User, UserPermission],
        };
      },
    }),
    AuthenticationModule.forRoot({
      // TODO: Implement a persistent storage mechanism, this means if a backend instance
      // fails in the cloud, all sessions will be lost (just a temporary workaround for now)
      allowInMemoryStorage: true,
      session: {
        absoluteTtl: '1d', // Signed out after 1 day automatically no matter how active the user is
        idleTtl: '1h', // Signed out after 1 hour of inactivity
      },
      emailVerification: {
        // IMPORTANT TODO: Update this to use the actual app URL once the load balancer is set up. 
        // For now, only localhost is supported for development.
        url: "http://localhost:3000/verify-email"
      },
      globalGuard: false,
    }),
    MailModule.forRootAsync({
      useFactory: () => ({
        // In development, each email (links included) is printed to the log.
        transport: new LogMailTransport(),
        // The emails' HTML: the templates in mail/templates, next to this file
        templates: new FileTemplateEngine({ dir: join(__dirname, 'mail/templates') }),
        from: 'Accounts <accounts@example.com>',
      }),
    }),
    NodesModule,
    CommentsModule,
    ProjectModule,
    ProjectPermissionsModule,
    StorageModule,
    UsersModule,
    AuthModule
  ],
  providers: [
    ActiveUserGuard,
    { provide: APP_GUARD, useExisting: AuthenticationGuard },
    { provide: APP_GUARD, useExisting: ActiveUserGuard },
  ],
})
export class AppModule {}
