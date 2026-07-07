import type { EntityService, EntityState } from '../entity';
import type { ServiceCallService } from '../service-call';

const AUTOMATION_ENTITY_PREFIX = 'automation.';

export class AutomationService {
  public static createInstance(
    entityService: EntityService,
    serviceCallService: ServiceCallService,
  ): AutomationService {
    return new AutomationService(entityService, serviceCallService);
  }

  constructor(
    private readonly entityService: EntityService,
    private readonly serviceCallService: ServiceCallService,
  ) {}

  public async listAutomations(): Promise<EntityState[] | undefined> {
    const states = await this.entityService.getStates();
    return states?.filter((entity) => entity.entityId.startsWith(AUTOMATION_ENTITY_PREFIX));
  }

  public async listAutomationsOrFail(): Promise<EntityState[]> {
    const result = await this.listAutomations();
    if (!result) throw new Error('Failed to list automations: No response');
    return result;
  }

  public triggerAutomation(entityId: string): Promise<EntityState[] | undefined> {
    return this.serviceCallService.callService('automation', 'trigger', { entity_id: entityId });
  }

  public async triggerAutomationOrFail(entityId: string): Promise<EntityState[]> {
    const result = await this.triggerAutomation(entityId);
    if (!result) throw new Error(`Failed to trigger automation '${entityId}': No response`);
    return result;
  }

  public setAutomationEnabled(
    entityId: string,
    enabled: boolean,
  ): Promise<EntityState[] | undefined> {
    return this.serviceCallService.callService('automation', enabled ? 'turn_on' : 'turn_off', {
      entity_id: entityId,
    });
  }

  public async setAutomationEnabledOrFail(
    entityId: string,
    enabled: boolean,
  ): Promise<EntityState[]> {
    const result = await this.setAutomationEnabled(entityId, enabled);
    if (!result) {
      throw new Error(
        `Failed to set automation '${entityId}' enabled to '${enabled}': No response`,
      );
    }
    return result;
  }
}
