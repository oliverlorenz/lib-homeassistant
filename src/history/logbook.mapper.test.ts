import { LogbookMapper } from './logbook.mapper';
import type { RawLogbookEntry } from './history.types';

describe('LogbookMapper', () => {
  describe('fromApiResponse', () => {
    it('maps a raw logbook entry to camelCase', () => {
      const raw: RawLogbookEntry = {
        when: '2026-07-07T10:00:00+00:00',
        name: 'Living Room Light',
        message: 'turned on',
        domain: 'light',
        entity_id: 'light.living_room',
        context_id: 'ctx1',
        context_user_id: null,
        icon: 'mdi:lightbulb',
        source: 'state of light.living_room',
      };

      expect(LogbookMapper.fromApiResponse(raw)).toEqual({
        when: '2026-07-07T10:00:00+00:00',
        name: 'Living Room Light',
        message: 'turned on',
        domain: 'light',
        entityId: 'light.living_room',
        contextId: 'ctx1',
        contextUserId: null,
        icon: 'mdi:lightbulb',
        source: 'state of light.living_room',
      });
    });
  });
});
