import { mockReset } from 'jest-mock-extended';
import { mockHomeAssistantClient } from '../client/client.mocks';
import { mockEntityState, mockRawEntityState } from '../entity/entity.mocks';
import { ServiceCallService } from './service-call.service';

beforeEach(() => {
  mockReset(mockHomeAssistantClient);
});

describe('ServiceCallService', () => {
  describe('createInstance', () => {
    it('creates a ServiceCallService instance', () => {
      expect(ServiceCallService.createInstance(mockHomeAssistantClient)).toBeInstanceOf(
        ServiceCallService,
      );
    });
  });

  describe('callService', () => {
    it('calls the service endpoint and returns the changed entities mapped to camelCase', async () => {
      mockHomeAssistantClient.post.mockResolvedValueOnce([mockRawEntityState]);
      const service = new ServiceCallService(mockHomeAssistantClient);

      const result = await service.callService('light', 'turn_on', {
        entity_id: 'light.living_room',
      });

      expect(result).toEqual([mockEntityState]);
      expect(mockHomeAssistantClient.post).toHaveBeenCalledWith('/api/services/light/turn_on', {
        entity_id: 'light.living_room',
      });
    });

    it('returns undefined when the client returns no response', async () => {
      mockHomeAssistantClient.post.mockResolvedValueOnce(undefined);
      const service = new ServiceCallService(mockHomeAssistantClient);

      const result = await service.callService('light', 'turn_on');

      expect(result).toBeUndefined();
    });
  });

  describe('callServiceOrFail', () => {
    it('returns the changed entities mapped to camelCase', async () => {
      mockHomeAssistantClient.post.mockResolvedValueOnce([mockRawEntityState]);
      const service = new ServiceCallService(mockHomeAssistantClient);

      await expect(
        service.callServiceOrFail('light', 'turn_on', { entity_id: 'light.living_room' }),
      ).resolves.toEqual([mockEntityState]);
    });

    it('throws a descriptive error when the client returns no response', async () => {
      mockHomeAssistantClient.post.mockResolvedValueOnce(undefined);
      const service = new ServiceCallService(mockHomeAssistantClient);

      await expect(service.callServiceOrFail('light', 'turn_on')).rejects.toThrow(
        "Failed to call service 'light.turn_on': No response",
      );
    });
  });
});
