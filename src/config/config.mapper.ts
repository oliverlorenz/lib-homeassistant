import type { HomeAssistantConfig, RawHomeAssistantConfig } from './config.types';

export class ConfigMapper {
  public static fromApiResponse(raw: RawHomeAssistantConfig): HomeAssistantConfig {
    return {
      version: raw.version,
      locationName: raw.location_name,
      latitude: raw.latitude,
      longitude: raw.longitude,
      elevation: raw.elevation,
      timeZone: raw.time_zone,
      unitSystem: {
        length: raw.unit_system.length,
        mass: raw.unit_system.mass,
        temperature: raw.unit_system.temperature,
        volume: raw.unit_system.volume,
      },
    };
  }
}
