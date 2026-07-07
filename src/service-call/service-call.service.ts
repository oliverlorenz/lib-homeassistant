import type { HomeAssistantClient } from '../client';
import { EntityMapper, type EntityState, type RawEntityState } from '../entity';
import type { ServiceCallData } from './service-call.types';

export class ServiceCallService {
  public static createInstance(client: HomeAssistantClient): ServiceCallService {
    return new ServiceCallService(client);
  }

  constructor(private readonly client: HomeAssistantClient) {}

  public async callService(
    domain: string,
    service: string,
    data?: ServiceCallData,
  ): Promise<EntityState[] | undefined> {
    const raw = await this.client.post<RawEntityState[]>(
      `/api/services/${domain}/${service}`,
      data,
    );
    return raw?.map((entity) => EntityMapper.fromApiResponse(entity));
  }

  public async callServiceOrFail(
    domain: string,
    service: string,
    data?: ServiceCallData,
  ): Promise<EntityState[]> {
    const result = await this.callService(domain, service, data);
    if (!result) throw new Error(`Failed to call service '${domain}.${service}': No response`);
    return result;
  }
}
