import { mockReset } from 'jest-mock-extended';
import type { EntityState } from '../entity';
import { mockEntityService, mockEntityState } from '../entity/entity.mocks';
import { mockServiceCallService } from '../service-call/service-call.mocks';
import { ScriptService } from './script.service';

const mockScriptEntityState: EntityState = {
  ...mockEntityState,
  entityId: 'script.good_morning',
  state: 'off',
};

beforeEach(() => {
  mockReset(mockEntityService);
  mockReset(mockServiceCallService);
});

describe('ScriptService', () => {
  describe('createInstance', () => {
    it('creates a ScriptService instance', () => {
      expect(
        ScriptService.createInstance(mockEntityService, mockServiceCallService),
      ).toBeInstanceOf(ScriptService);
    });
  });

  describe('listScripts', () => {
    it('returns only entities in the script domain', async () => {
      mockEntityService.getStates.mockResolvedValueOnce([mockEntityState, mockScriptEntityState]);
      const service = new ScriptService(mockEntityService, mockServiceCallService);

      const result = await service.listScripts();

      expect(result).toEqual([mockScriptEntityState]);
    });

    it('returns undefined when the entity service returns no response', async () => {
      mockEntityService.getStates.mockResolvedValueOnce(undefined);
      const service = new ScriptService(mockEntityService, mockServiceCallService);

      const result = await service.listScripts();

      expect(result).toBeUndefined();
    });
  });

  describe('listScriptsOrFail', () => {
    it('returns only entities in the script domain', async () => {
      mockEntityService.getStates.mockResolvedValueOnce([mockScriptEntityState]);
      const service = new ScriptService(mockEntityService, mockServiceCallService);

      await expect(service.listScriptsOrFail()).resolves.toEqual([mockScriptEntityState]);
    });

    it('throws a descriptive error when the entity service returns no response', async () => {
      mockEntityService.getStates.mockResolvedValueOnce(undefined);
      const service = new ScriptService(mockEntityService, mockServiceCallService);

      await expect(service.listScriptsOrFail()).rejects.toThrow(
        'Failed to list scripts: No response',
      );
    });
  });

  describe('runScript', () => {
    it('calls script.turn_on with the script entity id', async () => {
      mockServiceCallService.callService.mockResolvedValueOnce([mockScriptEntityState]);
      const service = new ScriptService(mockEntityService, mockServiceCallService);

      const result = await service.runScript('script.good_morning');

      expect(result).toEqual([mockScriptEntityState]);
      expect(mockServiceCallService.callService).toHaveBeenCalledWith('script', 'turn_on', {
        entity_id: 'script.good_morning',
      });
    });

    it('returns undefined when the service call returns no response', async () => {
      mockServiceCallService.callService.mockResolvedValueOnce(undefined);
      const service = new ScriptService(mockEntityService, mockServiceCallService);

      const result = await service.runScript('script.good_morning');

      expect(result).toBeUndefined();
    });
  });

  describe('runScriptOrFail', () => {
    it('returns the changed entities', async () => {
      mockServiceCallService.callService.mockResolvedValueOnce([mockScriptEntityState]);
      const service = new ScriptService(mockEntityService, mockServiceCallService);

      await expect(service.runScriptOrFail('script.good_morning')).resolves.toEqual([
        mockScriptEntityState,
      ]);
    });

    it('throws a descriptive error when the service call returns no response', async () => {
      mockServiceCallService.callService.mockResolvedValueOnce(undefined);
      const service = new ScriptService(mockEntityService, mockServiceCallService);

      await expect(service.runScriptOrFail('script.good_morning')).rejects.toThrow(
        "Failed to run script 'script.good_morning': No response",
      );
    });
  });
});
