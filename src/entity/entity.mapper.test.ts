import { EntityMapper } from './entity.mapper';
import { mockEntityState, mockRawEntityState } from './entity.mocks';

describe('EntityMapper', () => {
  describe('fromApiResponse', () => {
    it('maps a raw entity state to camelCase, leaving attributes untouched', () => {
      expect(EntityMapper.fromApiResponse(mockRawEntityState)).toEqual(mockEntityState);
    });
  });
});
