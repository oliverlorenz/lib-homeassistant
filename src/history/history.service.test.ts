import { mockReset } from 'jest-mock-extended';
import { mockHomeAssistantClient } from '../client/client.mocks';
import { mockEntityState, mockRawEntityState } from '../entity/entity.mocks';
import { HistoryService } from './history.service';
import type { RawLogbookEntry, TimeRange } from './history.types';

const range: TimeRange = {
  start: new Date('2026-07-01T00:00:00.000Z'),
  end: new Date('2026-07-07T00:00:00.000Z'),
};

const rawLogbookEntry: RawLogbookEntry = {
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

beforeEach(() => {
  mockReset(mockHomeAssistantClient);
});

describe('HistoryService', () => {
  describe('createInstance', () => {
    it('creates a HistoryService instance', () => {
      expect(HistoryService.createInstance(mockHomeAssistantClient)).toBeInstanceOf(HistoryService);
    });
  });

  describe('getHistory', () => {
    it('requests history for the entity and maps the changes to camelCase', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce([[mockRawEntityState]]);
      const service = new HistoryService(mockHomeAssistantClient);

      const result = await service.getHistory('light.living_room', range);

      expect(result).toEqual([mockEntityState]);
      expect(mockHomeAssistantClient.get).toHaveBeenCalledWith(
        `/api/history/period/${encodeURIComponent(range.start.toISOString())}?end_time=${encodeURIComponent(range.end.toISOString())}&filter_entity_id=light.living_room`,
      );
    });

    it('returns an empty array when the client responds with no history for the entity', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce([]);
      const service = new HistoryService(mockHomeAssistantClient);

      const result = await service.getHistory('light.living_room', range);

      expect(result).toEqual([]);
    });

    it('returns undefined when the client returns no response', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce(undefined);
      const service = new HistoryService(mockHomeAssistantClient);

      const result = await service.getHistory('light.living_room', range);

      expect(result).toBeUndefined();
    });
  });

  describe('getHistoryOrFail', () => {
    it('returns the mapped history', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce([[mockRawEntityState]]);
      const service = new HistoryService(mockHomeAssistantClient);

      await expect(service.getHistoryOrFail('light.living_room', range)).resolves.toEqual([
        mockEntityState,
      ]);
    });

    it('throws a descriptive error when the client returns no response', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce(undefined);
      const service = new HistoryService(mockHomeAssistantClient);

      await expect(service.getHistoryOrFail('light.living_room', range)).rejects.toThrow(
        "Failed to get history for entity 'light.living_room': No response",
      );
    });
  });

  describe('getLogbook', () => {
    it('requests the logbook for the given range without an entity filter', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce([rawLogbookEntry]);
      const service = new HistoryService(mockHomeAssistantClient);

      const result = await service.getLogbook(range);

      expect(result).toEqual([
        {
          when: '2026-07-07T10:00:00+00:00',
          name: 'Living Room Light',
          message: 'turned on',
          domain: 'light',
          entityId: 'light.living_room',
          contextId: 'ctx1',
          contextUserId: null,
          icon: 'mdi:lightbulb',
          source: 'state of light.living_room',
        },
      ]);
      expect(mockHomeAssistantClient.get).toHaveBeenCalledWith(
        `/api/logbook/${encodeURIComponent(range.start.toISOString())}?end_time=${encodeURIComponent(range.end.toISOString())}`,
      );
    });

    it('requests the logbook filtered to a single entity when provided', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce([rawLogbookEntry]);
      const service = new HistoryService(mockHomeAssistantClient);

      await service.getLogbook(range, 'light.living_room');

      expect(mockHomeAssistantClient.get).toHaveBeenCalledWith(
        `/api/logbook/${encodeURIComponent(range.start.toISOString())}?end_time=${encodeURIComponent(range.end.toISOString())}&entity=light.living_room`,
      );
    });

    it('returns undefined when the client returns no response', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce(undefined);
      const service = new HistoryService(mockHomeAssistantClient);

      const result = await service.getLogbook(range);

      expect(result).toBeUndefined();
    });
  });

  describe('getLogbookOrFail', () => {
    it('returns the mapped logbook entries', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce([rawLogbookEntry]);
      const service = new HistoryService(mockHomeAssistantClient);

      await expect(service.getLogbookOrFail(range)).resolves.toEqual([
        {
          when: '2026-07-07T10:00:00+00:00',
          name: 'Living Room Light',
          message: 'turned on',
          domain: 'light',
          entityId: 'light.living_room',
          contextId: 'ctx1',
          contextUserId: null,
          icon: 'mdi:lightbulb',
          source: 'state of light.living_room',
        },
      ]);
    });

    it('throws a descriptive error when the client returns no response', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce(undefined);
      const service = new HistoryService(mockHomeAssistantClient);

      await expect(service.getLogbookOrFail(range)).rejects.toThrow(
        'Failed to get logbook: No response',
      );
    });
  });
});
