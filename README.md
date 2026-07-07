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
  HomeAssistantWebSocketClient,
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

// Real-time updates over WebSocket, instead of polling the REST API
const ws = HomeAssistantWebSocketClient.createInstance({
  baseUrl: 'https://homeassistant.local:8123',
  token: '<long-lived-access-token>',
});
const subscriptionId = await ws.subscribeToStateChanges((entity) => {
  console.log(entity.entityId, entity.state);
});
await ws.unsubscribe(subscriptionId);
ws.disconnect();
```

Every method exists in two variants: a base version that resolves to `undefined` on failure, and an `OrFail`
version that throws a descriptive `Error` instead.

## REST vs WebSocket

The REST services (`EntityService`, `ServiceCallService`, ...) are request/response: fetch a state or call a
service and get an answer back. `HomeAssistantWebSocketClient` is for the opposite case — being notified the
moment any entity's state changes, without polling `getStates()` on an interval. It handles the
`auth_required` → `auth` → `auth_ok` handshake, and automatically reconnects with exponential backoff
(re-subscribing active subscriptions) if the connection drops. Note that a subscription id is only valid for
the connection it was issued on — after an automatic reconnect, previously active subscriptions keep
receiving events under the hood, but a new internal id is used, so store the id you get back from
`subscribeToStateChanges` for the lifetime of that call rather than assuming it's stable forever.
