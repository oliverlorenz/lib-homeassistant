import type { HomeAssistantClient } from '../client';
import { EntityMapper, type EntityState, type RawEntityState } from '../entity';
import { LogbookMapper } from './logbook.mapper';
import type { LogbookEntry, RawLogbookEntry, TimeRange } from './history.types';

export class HistoryService {
  public static createInstance(client: HomeAssistantClient): HistoryService {
    return new HistoryService(client);
  }

  constructor(private readonly client: HomeAssistantClient) {}

  public async getHistory(entityId: string, range: TimeRange): Promise<EntityState[] | undefined> {
    const params = new URLSearchParams({
      end_time: range.end.toISOString(),
      filter_entity_id: entityId,
    });
    const raw = await this.client.get<RawEntityState[][]>(
      `/api/history/period/${encodeURIComponent(range.start.toISOString())}?${params.toString()}`,
    );
    if (!raw) return undefined;
    return (raw[0] ?? []).map((entity) => EntityMapper.fromApiResponse(entity));
  }

  public async getHistoryOrFail(entityId: string, range: TimeRange): Promise<EntityState[]> {
    const result = await this.getHistory(entityId, range);
    if (!result) throw new Error(`Failed to get history for entity '${entityId}': No response`);
    return result;
  }

  public async getLogbook(
    range: TimeRange,
    entityId?: string,
  ): Promise<LogbookEntry[] | undefined> {
    const params = new URLSearchParams({ end_time: range.end.toISOString() });
    if (entityId !== undefined) params.set('entity', entityId);
    const raw = await this.client.get<RawLogbookEntry[]>(
      `/api/logbook/${encodeURIComponent(range.start.toISOString())}?${params.toString()}`,
    );
    return raw?.map((entry) => LogbookMapper.fromApiResponse(entry));
  }

  public async getLogbookOrFail(range: TimeRange, entityId?: string): Promise<LogbookEntry[]> {
    const result = await this.getLogbook(range, entityId);
    if (!result) throw new Error('Failed to get logbook: No response');
    return result;
  }
}
