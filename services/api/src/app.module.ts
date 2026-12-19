import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { NodesModule } from './nodes/nodes.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ItemNode } from './entities/node.entity';
import { Project } from './entities/project.entity';
import { Version } from './entities/version.entity';
import { Comment } from './entities/comment.entity';
import { CommentsModule } from './comments/comments.modules';
import { getDatabaseConfig } from './database.config';
import { ProjectModule } from './projects/project.module';
import { StorageModule } from './storage/storage.module';
import { User } from './entities/user.entity';
import { AuthModule } from './authentication/auth.module';
import { AuthenticationModule } from '@nestjs/authentication';
import { FileTemplateEngine, LogMailTransport, MailModule } from '@nestjs/mail';
import { join } from 'node:path';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        return {
          ...getDatabaseConfig((name) => configService.get<string>(name)),
          entities: [ItemNode, Project, Version, Comment, User],
        };
      },
    }),
    AuthenticationModule.forRoot({
      session: {
        absoluteTtl: '1d', // Signed out after 1 day automatically no matter how active the user is
        idleTtl: '1h', // Signed out after 1 hour of inactivity
      },
      emailVerification: {
        // IMPORTANT TODO: Update this to use the actual app URL once the load balancer is set up. 
        // For now, only localhost is supported for development.
        url: "http://localhost:3000/verify-email"
      }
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
    StorageModule,
    AuthModule
  ],
})
export class AppModule {}
