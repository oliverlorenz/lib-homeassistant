import { mockReset } from 'jest-mock-extended';
import type { EntityState } from '../entity';
import { mockEntityService, mockEntityState } from '../entity/entity.mocks';
import { mockServiceCallService } from '../service-call/service-call.mocks';
import { AutomationService } from './automation.service';

const mockAutomationEntityState: EntityState = {
  ...mockEntityState,
  entityId: 'automation.morning_routine',
  state: 'on',
};

beforeEach(() => {
  mockReset(mockEntityService);
  mockReset(mockServiceCallService);
});

describe('AutomationService', () => {
  describe('createInstance', () => {
    it('creates an AutomationService instance', () => {
      expect(
        AutomationService.createInstance(mockEntityService, mockServiceCallService),
      ).toBeInstanceOf(AutomationService);
    });
  });

  describe('listAutomations', () => {
    it('returns only entities in the automation domain', async () => {
      mockEntityService.getStates.mockResolvedValueOnce([
        mockEntityState,
        mockAutomationEntityState,
      ]);
      const service = new AutomationService(mockEntityService, mockServiceCallService);

      const result = await service.listAutomations();

      expect(result).toEqual([mockAutomationEntityState]);
    });

    it('returns undefined when the entity service returns no response', async () => {
      mockEntityService.getStates.mockResolvedValueOnce(undefined);
      const service = new AutomationService(mockEntityService, mockServiceCallService);

      const result = await service.listAutomations();

      expect(result).toBeUndefined();
    });
  });

  describe('listAutomationsOrFail', () => {
    it('returns only entities in the automation domain', async () => {
      mockEntityService.getStates.mockResolvedValueOnce([mockAutomationEntityState]);
      const service = new AutomationService(mockEntityService, mockServiceCallService);

      await expect(service.listAutomationsOrFail()).resolves.toEqual([mockAutomationEntityState]);
    });

    it('throws a descriptive error when the entity service returns no response', async () => {
      mockEntityService.getStates.mockResolvedValueOnce(undefined);
      const service = new AutomationService(mockEntityService, mockServiceCallService);

      await expect(service.listAutomationsOrFail()).rejects.toThrow(
        'Failed to list automations: No response',
      );
    });
  });

  describe('triggerAutomation', () => {
    it('calls automation.trigger with the automation entity id', async () => {
      mockServiceCallService.callService.mockResolvedValueOnce([mockAutomationEntityState]);
      const service = new AutomationService(mockEntityService, mockServiceCallService);

      const result = await service.triggerAutomation('automation.morning_routine');

      expect(result).toEqual([mockAutomationEntityState]);
      expect(mockServiceCallService.callService).toHaveBeenCalledWith('automation', 'trigger', {
        entity_id: 'automation.morning_routine',
      });
    });

    it('returns undefined when the service call returns no response', async () => {
      mockServiceCallService.callService.mockResolvedValueOnce(undefined);
      const service = new AutomationService(mockEntityService, mockServiceCallService);

      const result = await service.triggerAutomation('automation.morning_routine');

      expect(result).toBeUndefined();
    });
  });

  describe('triggerAutomationOrFail', () => {
    it('returns the changed entities', async () => {
      mockServiceCallService.callService.mockResolvedValueOnce([mockAutomationEntityState]);
      const service = new AutomationService(mockEntityService, mockServiceCallService);

      await expect(service.triggerAutomationOrFail('automation.morning_routine')).resolves.toEqual([
        mockAutomationEntityState,
      ]);
    });

    it('throws a descriptive error when the service call returns no response', async () => {
      mockServiceCallService.callService.mockResolvedValueOnce(undefined);
      const service = new AutomationService(mockEntityService, mockServiceCallService);

      await expect(service.triggerAutomationOrFail('automation.morning_routine')).rejects.toThrow(
        "Failed to trigger automation 'automation.morning_routine': No response",
      );
    });
  });

  describe('setAutomationEnabled', () => {
    it('calls automation.turn_on when enabled is true', async () => {
      mockServiceCallService.callService.mockResolvedValueOnce([mockAutomationEntityState]);
      const service = new AutomationService(mockEntityService, mockServiceCallService);

      const result = await service.setAutomationEnabled('automation.morning_routine', true);

      expect(result).toEqual([mockAutomationEntityState]);
      expect(mockServiceCallService.callService).toHaveBeenCalledWith('automation', 'turn_on', {
        entity_id: 'automation.morning_routine',
      });
    });

    it('calls automation.turn_off when enabled is false', async () => {
      mockServiceCallService.callService.mockResolvedValueOnce([mockAutomationEntityState]);
      const service = new AutomationService(mockEntityService, mockServiceCallService);

      await service.setAutomationEnabled('automation.morning_routine', false);

      expect(mockServiceCallService.callService).toHaveBeenCalledWith('automation', 'turn_off', {
        entity_id: 'automation.morning_routine',
      });
    });

    it('returns undefined when the service call returns no response', async () => {
      mockServiceCallService.callService.mockResolvedValueOnce(undefined);
      const service = new AutomationService(mockEntityService, mockServiceCallService);

      const result = await service.setAutomationEnabled('automation.morning_routine', true);

      expect(result).toBeUndefined();
    });
  });

  describe('setAutomationEnabledOrFail', () => {
    it('returns the changed entities', async () => {
      mockServiceCallService.callService.mockResolvedValueOnce([mockAutomationEntityState]);
      const service = new AutomationService(mockEntityService, mockServiceCallService);

      await expect(
        service.setAutomationEnabledOrFail('automation.morning_routine', true),
      ).resolves.toEqual([mockAutomationEntityState]);
    });

    it('throws a descriptive error when the service call returns no response', async () => {
      mockServiceCallService.callService.mockResolvedValueOnce(undefined);
      const service = new AutomationService(mockEntityService, mockServiceCallService);

      await expect(
        service.setAutomationEnabledOrFail('automation.morning_routine', false),
      ).rejects.toThrow(
        "Failed to set automation 'automation.morning_routine' enabled to 'false': No response",
      );
    });
  });
});
