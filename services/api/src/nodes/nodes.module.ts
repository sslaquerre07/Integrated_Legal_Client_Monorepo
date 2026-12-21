import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm'
import { NodesController } from './nodes.controller';
import { NodesService } from './nodes.service';
import { ItemNode } from '../common/entities/node.entity';
import { Version } from '../common/entities/version.entity';
import { VersionsService } from './versions.service';
import { ProjectModule } from '../projects/project.module';

@Module({
  imports: [TypeOrmModule.forFeature([ItemNode, Version]), ProjectModule],
  controllers: [NodesController],
  providers: [NodesService, VersionsService],
  exports: [VersionsService]
})
export class NodesModule {}
