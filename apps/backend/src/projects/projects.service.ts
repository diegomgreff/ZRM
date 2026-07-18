import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { DesktopGateway } from '../agents/desktop.gateway';

@Injectable()
export class ProjectsService {
  private readonly logger = new Logger(ProjectsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AiService,
    private readonly desktopGateway: DesktopGateway,
  ) {}

  // Fluxo A: Criar novo projeto do zero
  async createNewProject(
    clientId: string,
    name: string,
    prompt: string,
    stackId: string,
  ) {
    this.logger.log(`Starting Flow A: Create new project '${name}'`);

    const project = await this.prisma.project.create({
      data: {
        name,
        clientId,
        stackId,
        status: 'draft',
      },
    });

    const task = await this.prisma.iATask.create({
      data: {
        projectId: project.id,
        type: 'requirements',
        status: 'running',
        prompt,
        model: 'llama3', // Default local model
      },
    });

    // Simulando a chamada assíncrona da IA
    this.runAiRequirements(task.id, prompt).catch((e) => this.logger.error(e));

    return project;
  }

  private async runAiRequirements(taskId: string, prompt: string) {
    try {
      const messages = [
        {
          role: 'system' as const,
          content:
            'You are an architecture agent. Break this prompt into structured JSON requirements.',
        },
        { role: 'user' as const, content: prompt },
      ];

      const response = await this.aiService.generateCompletion(
        messages,
        'llama3',
        true,
      );

      await this.prisma.iATask.update({
        where: { id: taskId },
        data: {
          status: 'completed',
          result: response.content,
          tokens: response.usage.total_tokens,
        },
      });

      this.logger.log(`Task ${taskId} completed`);
    } catch (error) {
      await this.prisma.iATask.update({
        where: { id: taskId },
        data: {
          status: 'failed',
          result: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }
  }

  // Fluxo B: Analisar e continuar projeto existente
  analyzeExistingProject(agentId: string, folderPath: string) {
    this.logger.log(
      `Starting Flow B: Analyzing existing project at ${folderPath} via Agent ${agentId}`,
    );

    // Command sent to Desktop Agent
    const success = this.desktopGateway.sendCommandToAgent(
      agentId,
      'scan_project',
      { path: folderPath },
    );

    if (!success) {
      throw new Error(`Agent ${agentId} is not connected.`);
    }

    return { message: 'Scan command sent to agent successfully.' };
  }
}
