import type { HomeAssistantClient } from '../client';
import { EntityMapper } from './entity.mapper';
import type { EntityState, RawEntityState } from './entity.types';

export class EntityService {
  public static createInstance(client: HomeAssistantClient): EntityService {
    return new EntityService(client);
  }

  constructor(private readonly client: HomeAssistantClient) {}

  public async getStates(): Promise<EntityState[] | undefined> {
    const raw = await this.client.get<RawEntityState[]>('/api/states');
    return raw?.map((entity) => EntityMapper.fromApiResponse(entity));
  }

  public async getStatesOrFail(): Promise<EntityState[]> {
    const result = await this.getStates();
    if (!result) throw new Error('Failed to get entity states: No response');
    return result;
  }

  public async getState(entityId: string): Promise<EntityState | undefined> {
    const raw = await this.client.get<RawEntityState>(
      `/api/states/${encodeURIComponent(entityId)}`,
    );
    return raw ? EntityMapper.fromApiResponse(raw) : undefined;
  }

  public async getStateOrFail(entityId: string): Promise<EntityState> {
    const result = await this.getState(entityId);
    if (!result) throw new Error(`Failed to get state for entity '${entityId}': No response`);
    return result;
  }
}
