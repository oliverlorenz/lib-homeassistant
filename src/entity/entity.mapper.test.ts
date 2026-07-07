import { EntityMapper } from './entity.mapper';
import {
  mockEntityState,
  mockEntityStateWithoutContext,
  mockRawEntityState,
  mockRawEntityStateWithoutContext,
} from './entity.mocks';

describe('EntityMapper', () => {
  describe('fromApiResponse', () => {
    it('maps a raw entity state to camelCase, leaving attributes untouched', () => {
      expect(EntityMapper.fromApiResponse(mockRawEntityState)).toEqual(mockEntityState);
    });

    it('omits context when the raw entity state has none, as returned by the history API', () => {
      expect(EntityMapper.fromApiResponse(mockRawEntityStateWithoutContext)).toEqual(
        mockEntityStateWithoutContext,
      );
    });
  });
});
