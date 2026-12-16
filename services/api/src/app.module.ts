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
        absoluteTtl: '7d', // Signed out after 7 days automatically no matter how active the user is
        idleTtl: '1d', // Signed out after 1 day of inactivity
      }
    }),
    NodesModule,
    CommentsModule,
    ProjectModule,
    StorageModule,
    AuthModule
  ],
})
export class AppModule {}
