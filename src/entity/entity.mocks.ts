import { mock } from 'jest-mock-extended';
import type { EntityService } from './entity.service';
import type { EntityState, RawEntityState } from './entity.types';

export const mockEntityService = mock<EntityService>();

export const mockRawEntityState: RawEntityState = {
  entity_id: 'light.living_room',
  state: 'on',
  attributes: { friendly_name: 'Living Room Light', brightness: 180 },
  last_changed: '2026-07-07T10:00:00+00:00',
  last_updated: '2026-07-07T10:00:00+00:00',
  context: { id: 'ctx1', parent_id: null, user_id: null },
};

export const mockEntityState: EntityState = {
  entityId: 'light.living_room',
  state: 'on',
  attributes: { friendly_name: 'Living Room Light', brightness: 180 },
  lastChanged: '2026-07-07T10:00:00+00:00',
  lastUpdated: '2026-07-07T10:00:00+00:00',
  context: { id: 'ctx1', parentId: null, userId: null },
};

export const mockRawEntityStateWithoutContext: RawEntityState = {
  entity_id: 'person.oliver',
  state: 'home',
  attributes: { friendly_name: 'Oliver' },
  last_changed: '2026-07-07T10:00:00+00:00',
  last_updated: '2026-07-07T10:00:00+00:00',
};

export const mockEntityStateWithoutContext: EntityState = {
  entityId: 'person.oliver',
  state: 'home',
  attributes: { friendly_name: 'Oliver' },
  lastChanged: '2026-07-07T10:00:00+00:00',
  lastUpdated: '2026-07-07T10:00:00+00:00',
};
