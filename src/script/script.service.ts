import type { EntityService, EntityState } from '../entity';
import type { ServiceCallService } from '../service-call';

const SCRIPT_ENTITY_PREFIX = 'script.';

export class ScriptService {
  public static createInstance(
    entityService: EntityService,
    serviceCallService: ServiceCallService,
  ): ScriptService {
    return new ScriptService(entityService, serviceCallService);
  }

  constructor(
    private readonly entityService: EntityService,
    private readonly serviceCallService: ServiceCallService,
  ) {}

  public async listScripts(): Promise<EntityState[] | undefined> {
    const states = await this.entityService.getStates();
    return states?.filter((entity) => entity.entityId.startsWith(SCRIPT_ENTITY_PREFIX));
  }

  public async listScriptsOrFail(): Promise<EntityState[]> {
    const result = await this.listScripts();
    if (!result) throw new Error('Failed to list scripts: No response');
    return result;
  }

  public runScript(scriptEntityId: string): Promise<EntityState[] | undefined> {
    return this.serviceCallService.callService('script', 'turn_on', {
      entity_id: scriptEntityId,
    });
  }

  public async runScriptOrFail(scriptEntityId: string): Promise<EntityState[]> {
    const result = await this.runScript(scriptEntityId);
    if (!result) throw new Error(`Failed to run script '${scriptEntityId}': No response`);
    return result;
  }
}
