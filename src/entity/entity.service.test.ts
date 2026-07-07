import { mockReset } from 'jest-mock-extended';
import { mockHomeAssistantClient } from '../client/client.mocks';
import { EntityService } from './entity.service';
import { mockEntityState, mockRawEntityState } from './entity.mocks';

beforeEach(() => {
  mockReset(mockHomeAssistantClient);
});

describe('EntityService', () => {
  describe('createInstance', () => {
    it('creates an EntityService instance', () => {
      expect(EntityService.createInstance(mockHomeAssistantClient)).toBeInstanceOf(EntityService);
    });
  });

  describe('getStates', () => {
    it('returns all entity states mapped to camelCase', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce([mockRawEntityState]);
      const service = new EntityService(mockHomeAssistantClient);

      const result = await service.getStates();

      expect(result).toEqual([mockEntityState]);
      expect(mockHomeAssistantClient.get).toHaveBeenCalledWith('/api/states');
    });

    it('returns undefined when the client returns no response', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce(undefined);
      const service = new EntityService(mockHomeAssistantClient);

      const result = await service.getStates();

      expect(result).toBeUndefined();
    });
  });

  describe('getStatesOrFail', () => {
    it('returns all entity states mapped to camelCase', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce([mockRawEntityState]);
      const service = new EntityService(mockHomeAssistantClient);

      await expect(service.getStatesOrFail()).resolves.toEqual([mockEntityState]);
    });

    it('throws a descriptive error when the client returns no response', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce(undefined);
      const service = new EntityService(mockHomeAssistantClient);

      await expect(service.getStatesOrFail()).rejects.toThrow(
        'Failed to get entity states: No response',
      );
    });
  });

  describe('getState', () => {
    it('returns a single entity state mapped to camelCase', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce(mockRawEntityState);
      const service = new EntityService(mockHomeAssistantClient);

      const result = await service.getState('light.living_room');

      expect(result).toEqual(mockEntityState);
      expect(mockHomeAssistantClient.get).toHaveBeenCalledWith('/api/states/light.living_room');
    });

    it('returns undefined when the client returns no response', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce(undefined);
      const service = new EntityService(mockHomeAssistantClient);

      const result = await service.getState('light.living_room');

      expect(result).toBeUndefined();
    });
  });

  describe('getStateOrFail', () => {
    it('returns a single entity state mapped to camelCase', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce(mockRawEntityState);
      const service = new EntityService(mockHomeAssistantClient);

      await expect(service.getStateOrFail('light.living_room')).resolves.toEqual(mockEntityState);
    });

    it('throws a descriptive error when the client returns no response', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce(undefined);
      const service = new EntityService(mockHomeAssistantClient);

      await expect(service.getStateOrFail('light.living_room')).rejects.toThrow(
        "Failed to get state for entity 'light.living_room': No response",
      );
    });
  });
});
