import type { HomeAssistantClient } from '../client';
import { ConfigMapper } from './config.mapper';
import type { HomeAssistantConfig, RawApiStatus, RawHomeAssistantConfig } from './config.types';

const API_RUNNING_MESSAGE = 'API running.';

export class ConfigService {
  public static createInstance(client: HomeAssistantClient): ConfigService {
    return new ConfigService(client);
  }

  constructor(private readonly client: HomeAssistantClient) {}

  public async getConfig(): Promise<HomeAssistantConfig | undefined> {
    const raw = await this.client.get<RawHomeAssistantConfig>('/api/config');
    return raw ? ConfigMapper.fromApiResponse(raw) : undefined;
  }

  public async getConfigOrFail(): Promise<HomeAssistantConfig> {
    const result = await this.getConfig();
    if (!result) throw new Error('Failed to get config: No response');
    return result;
  }

  public async checkConnection(): Promise<boolean> {
    const status = await this.client.get<RawApiStatus>('/api/');
    return status?.message === API_RUNNING_MESSAGE;
  }
}
