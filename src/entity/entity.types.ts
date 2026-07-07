import type { CamelCasedPropertiesDeep } from 'type-fest';

export type RawEntityContext = {
  id: string;
  parent_id: string | null;
  user_id: string | null;
};

export type RawEntityState = {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
  last_changed: string;
  last_updated: string;
  context?: RawEntityContext;
};

export type EntityState = CamelCasedPropertiesDeep<
  Omit<RawEntityState, 'attributes' | 'context'>
> & {
  attributes: Record<string, unknown>;
  context?: CamelCasedPropertiesDeep<RawEntityContext>;
};
