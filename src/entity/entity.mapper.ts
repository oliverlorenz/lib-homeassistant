import type { EntityState, RawEntityState } from './entity.types';

export class EntityMapper {
  public static fromApiResponse(raw: RawEntityState): EntityState {
    return {
      entityId: raw.entity_id,
      state: raw.state,
      attributes: raw.attributes,
      lastChanged: raw.last_changed,
      lastUpdated: raw.last_updated,
      ...(raw.context !== undefined && {
        context: {
          id: raw.context.id,
          parentId: raw.context.parent_id,
          userId: raw.context.user_id,
        },
      }),
    };
  }
}
