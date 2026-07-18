import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import {
  ChatMessage,
  AICompletionRequest,
  AICompletionResponse,
} from './interfaces';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly providerUrl =
    process.env.AI_PROVIDER_URL || 'http://localhost:11434/v1'; // Default Ollama OpenAI compat
  private readonly defaultModel = process.env.AI_DEFAULT_MODEL || 'llama3';

  async generateCompletion(
    messages: ChatMessage[],
    model: string = this.defaultModel,
    jsonMode = false,
  ): Promise<AICompletionResponse> {
    const requestPayload: AICompletionRequest = {
      model,
      messages,
      temperature: 0.7,
    };

    if (jsonMode) {
      requestPayload.response_format = { type: 'json_object' };
    }

    try {
      const startTime = Date.now();
      this.logger.log(`Calling AI model ${model} at ${this.providerUrl}`);

      const response = await axios.post<any>(
        `${this.providerUrl}/chat/completions`,
        requestPayload,
        {
          headers: {
            'Content-Type': 'application/json',
            ...(process.env.AI_PROVIDER_KEY && {
              Authorization: `Bearer ${process.env.AI_PROVIDER_KEY}`,
            }),
          },
        },
      );

      const duration = Date.now() - startTime;

      const usage = response.data?.usage || {
        prompt_tokens: 0,
        completion_tokens: 0,
        total_tokens: 0,
      };

      this.logger.log(
        `AI Response received in ${duration}ms. Tokens: ${usage.total_tokens as number}`,
      );

      return {
        content: String(response.data?.choices?.[0]?.message?.content || ''),
        model: String(response.data?.model || model),
        usage: {
          prompt_tokens: Number(usage.prompt_tokens || 0),
          completion_tokens: Number(usage.completion_tokens || 0),
          total_tokens: Number(usage.total_tokens || 0),
        },
      };
    } catch (error: unknown) {
      const err = error as any;
      this.logger.error(`Failed to call AI provider: ${err.message as string}`);
      if (err.response) {
        this.logger.error(
          `Response data: ${JSON.stringify(err.response.data)}`,
        );
      }
      throw new Error(`AI Provider Error: ${err.message as string}`);
    }
  }

  // Helper method for specific agent tasks
  async generateCodeDiff(
    existingCode: string,
    requirements: string,
  ): Promise<string> {
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content:
          'You are an expert software engineer. Respond ONLY with the raw updated code or diff based on instructions, with no conversational text.',
      },
      {
        role: 'user',
        content: `Existing Code:\n\`\`\`\n${existingCode}\n\`\`\`\n\nRequirements:\n${requirements}\n\nPlease update the code to meet the requirements.`,
      },
    ];

    const result = await this.generateCompletion(messages);
    return result.content;
  }
}
