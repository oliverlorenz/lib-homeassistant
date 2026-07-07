import type { HomeAssistantClient } from '../client';

export class TemplateService {
  public static createInstance(client: HomeAssistantClient): TemplateService {
    return new TemplateService(client);
  }

  constructor(private readonly client: HomeAssistantClient) {}

  public renderTemplate(template: string): Promise<string | undefined> {
    return this.client.postText('/api/template', { template });
  }

  public async renderTemplateOrFail(template: string): Promise<string> {
    const result = await this.renderTemplate(template);
    if (result === undefined) throw new Error('Failed to render template: No response');
    return result;
  }
}
