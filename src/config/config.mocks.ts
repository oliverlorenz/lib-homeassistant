import type { HomeAssistantConfig, RawHomeAssistantConfig } from './config.types';

export const mockRawHomeAssistantConfig: RawHomeAssistantConfig = {
  version: '2026.7.0',
  location_name: 'Home',
  latitude: 52.3731339,
  longitude: 4.8903147,
  elevation: 0,
  time_zone: 'Europe/Amsterdam',
  unit_system: {
    length: 'km',
    mass: 'kg',
    temperature: '°C',
    volume: 'L',
  },
};

export const mockHomeAssistantConfig: HomeAssistantConfig = {
  version: '2026.7.0',
  locationName: 'Home',
  latitude: 52.3731339,
  longitude: 4.8903147,
  elevation: 0,
  timeZone: 'Europe/Amsterdam',
  unitSystem: {
    length: 'km',
    mass: 'kg',
    temperature: '°C',
    volume: 'L',
  },
};
