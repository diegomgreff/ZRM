import { Controller, Post, Body } from '@nestjs/common';
import { ProjectsService } from './projects.service';

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post('new')
  async createNewProject(
    @Body()
    body: {
      clientId: string;
      name: string;
      prompt: string;
      stackId: string;
    },
  ) {
    return this.projectsService.createNewProject(
      body.clientId,
      body.name,
      body.prompt,
      body.stackId,
    );
  }

  @Post('analyze-existing')
  analyzeExisting(@Body() body: { agentId: string; folderPath: string }) {
    return this.projectsService.analyzeExistingProject(
      body.agentId,
      body.folderPath,
    );
  }
}
