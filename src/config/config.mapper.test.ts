import { ConfigMapper } from './config.mapper';
import { mockHomeAssistantConfig, mockRawHomeAssistantConfig } from './config.mocks';

describe('ConfigMapper', () => {
  describe('fromApiResponse', () => {
    it('maps a raw config response to camelCase', () => {
      expect(ConfigMapper.fromApiResponse(mockRawHomeAssistantConfig)).toEqual(
        mockHomeAssistantConfig,
      );
    });
  });
});
