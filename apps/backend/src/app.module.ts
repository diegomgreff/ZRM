import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AgentsModule } from './agents/agents.module';
import { AiModule } from './ai/ai.module';
import { ProjectsModule } from './projects/projects.module';

@Module({
  imports: [PrismaModule, AgentsModule, AiModule, ProjectsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
