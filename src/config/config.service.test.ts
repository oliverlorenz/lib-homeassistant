import { mockReset } from 'jest-mock-extended';
import { mockHomeAssistantClient } from '../client/client.mocks';
import { ConfigService } from './config.service';
import { mockHomeAssistantConfig, mockRawHomeAssistantConfig } from './config.mocks';

beforeEach(() => {
  mockReset(mockHomeAssistantClient);
});

describe('ConfigService', () => {
  describe('createInstance', () => {
    it('creates a ConfigService instance', () => {
      expect(ConfigService.createInstance(mockHomeAssistantClient)).toBeInstanceOf(ConfigService);
    });
  });

  describe('getConfig', () => {
    it('returns the config mapped to camelCase', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce(mockRawHomeAssistantConfig);
      const service = new ConfigService(mockHomeAssistantClient);

      const result = await service.getConfig();

      expect(result).toEqual(mockHomeAssistantConfig);
      expect(mockHomeAssistantClient.get).toHaveBeenCalledWith('/api/config');
    });

    it('returns undefined when the client returns no response', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce(undefined);
      const service = new ConfigService(mockHomeAssistantClient);

      const result = await service.getConfig();

      expect(result).toBeUndefined();
    });
  });

  describe('getConfigOrFail', () => {
    it('returns the config mapped to camelCase', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce(mockRawHomeAssistantConfig);
      const service = new ConfigService(mockHomeAssistantClient);

      await expect(service.getConfigOrFail()).resolves.toEqual(mockHomeAssistantConfig);
    });

    it('throws a descriptive error when the client returns no response', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce(undefined);
      const service = new ConfigService(mockHomeAssistantClient);

      await expect(service.getConfigOrFail()).rejects.toThrow('Failed to get config: No response');
    });
  });

  describe('checkConnection', () => {
    it('returns true when the API responds with the running message', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce({ message: 'API running.' });
      const service = new ConfigService(mockHomeAssistantClient);

      const result = await service.checkConnection();

      expect(result).toBe(true);
      expect(mockHomeAssistantClient.get).toHaveBeenCalledWith('/api/');
    });

    it('returns false when the API responds with an unexpected message', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce({ message: 'unexpected' });
      const service = new ConfigService(mockHomeAssistantClient);

      const result = await service.checkConnection();

      expect(result).toBe(false);
    });

    it('returns false when the client returns no response', async () => {
      mockHomeAssistantClient.get.mockResolvedValueOnce(undefined);
      const service = new ConfigService(mockHomeAssistantClient);

      const result = await service.checkConnection();

      expect(result).toBe(false);
    });
  });
});
