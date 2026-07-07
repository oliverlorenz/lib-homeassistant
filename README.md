# lib-homeassistant

A TypeScript client for the [Home Assistant](https://www.home-assistant.io/) REST API. Authenticates with a
Long-Lived Access Token and lets you read entity states and call any Home Assistant service (turn on a light, run a
script, trigger an automation, ...).

## Installation

To install lib-homeassistant, use npm:

```bash
npm install @oliverlorenz/lib-homeassistant
```

## Usage

```typescript
import {
  AutomationService,
  ConfigService,
  EntityService,
  HistoryService,
  HomeAssistantClient,
  ScriptService,
  ServiceCallService,
  TemplateService,
} from '@oliverlorenz/lib-homeassistant';

const client = HomeAssistantClient.createInstance({
  baseUrl: 'https://homeassistant.local:8123',
  token: '<long-lived-access-token>',
});

// Entities
const entities = EntityService.createInstance(client);
const allStates = await entities.getStatesOrFail();
const livingRoomLight = await entities.getStateOrFail('light.living_room');

// Generic service call — the building block for scripts, automations, and any other action
const services = ServiceCallService.createInstance(client);
await services.callServiceOrFail('light', 'turn_on', { entity_id: 'light.living_room' });

// Scripts
const scripts = ScriptService.createInstance(entities, services);
const availableScripts = await scripts.listScriptsOrFail();
await scripts.runScriptOrFail('script.good_morning');

// Automations
const automations = AutomationService.createInstance(entities, services);
const allAutomations = await automations.listAutomationsOrFail();
await automations.triggerAutomationOrFail('automation.morning_routine');
await automations.setAutomationEnabledOrFail('automation.morning_routine', false);

// History & logbook
const history = HistoryService.createInstance(client);
const range = { start: new Date('2026-07-01'), end: new Date('2026-07-07') };
await history.getHistoryOrFail('sensor.living_room_temperature', range);
await history.getLogbookOrFail(range, 'light.living_room');

// Templates
const templates = TemplateService.createInstance(client);
await templates.renderTemplateOrFail('{{ states("sensor.living_room_temperature") }}');

// Config & connection health-check
const config = ConfigService.createInstance(client);
await config.getConfigOrFail();
const isReachable = await config.checkConnection();
```

Every method exists in two variants: a base version that resolves to `undefined` on failure, and an `OrFail`
version that throws a descriptive `Error` instead.
