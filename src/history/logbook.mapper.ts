import type { LogbookEntry, RawLogbookEntry } from './history.types';

export class LogbookMapper {
  public static fromApiResponse(raw: RawLogbookEntry): LogbookEntry {
    return {
      when: raw.when,
      name: raw.name,
      message: raw.message,
      domain: raw.domain,
      entityId: raw.entity_id,
      contextId: raw.context_id,
      contextUserId: raw.context_user_id,
      icon: raw.icon,
      source: raw.source,
    };
  }
}
