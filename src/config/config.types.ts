import type { CamelCasedPropertiesDeep } from 'type-fest';

export type RawUnitSystem = {
  length: string;
  mass: string;
  temperature: string;
  volume: string;
};

export type RawHomeAssistantConfig = {
  version: string;
  location_name: string;
  latitude: number;
  longitude: number;
  elevation: number;
  time_zone: string;
  unit_system: RawUnitSystem;
};

export type HomeAssistantConfig = CamelCasedPropertiesDeep<RawHomeAssistantConfig>;

export type RawApiStatus = {
  message: string;
};
