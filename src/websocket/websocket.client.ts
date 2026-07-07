import { EntityMapper, type EntityState, type RawEntityState } from '../entity';
import type { HomeAssistantWebSocketClientOptions } from './websocket.types';

const RECONNECT_BASE_DELAY_MS = 1000;
const RECONNECT_MAX_DELAY_MS = 30000;

type PendingResult = {
  resolve: () => void;
  reject: (error: Error) => void;
};

type RawStateChangedEvent = {
  event_type: 'state_changed';
  data: {
    entity_id: string;
    old_state: RawEntityState | null;
    new_state: RawEntityState | null;
  };
};

type AuthRequiredMessage = { type: 'auth_required' };
type AuthOkMessage = { type: 'auth_ok' };
type AuthInvalidMessage = { type: 'auth_invalid'; message: string };
type ResultMessage = {
  type: 'result';
  id: number;
  success: boolean;
  error?: { code: string; message: string };
};
type EventMessage = { type: 'event'; id: number; event: RawStateChangedEvent };

type IncomingMessage =
  AuthRequiredMessage | AuthOkMessage | AuthInvalidMessage | ResultMessage | EventMessage;

type OutgoingCommand =
  | { id: number; type: 'subscribe_events'; event_type: 'state_changed' }
  | { id: number; type: 'unsubscribe_events'; subscription: number };

function toWebSocketUrl(baseUrl: string): string {
  const url = new URL('/api/websocket', baseUrl);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  return url.toString();
}

export class HomeAssistantWebSocketClient {
  public static createInstance(
    options: HomeAssistantWebSocketClientOptions,
  ): HomeAssistantWebSocketClient {
    return new HomeAssistantWebSocketClient(
      options.baseUrl,
      options.token,
      options.createWebSocket ?? ((url): WebSocket => new WebSocket(url)),
    );
  }

  constructor(
    private readonly baseUrl: string,
    private readonly token: string,
    private readonly createWebSocket: (url: string) => WebSocket,
  ) {}

  private ws: WebSocket | undefined;
  private connection: Promise<void> | undefined;
  private pendingAuth: PendingResult | undefined;
  private reconnectTimer: ReturnType<typeof setTimeout> | undefined;
  private nextMessageId = 1;
  private reconnectAttempts = 0;
  private manuallyDisconnected = false;
  private readonly pendingResults = new Map<number, PendingResult>();
  private readonly subscriptions = new Map<number, (entity: EntityState) => void>();

  public async subscribeToStateChanges(callback: (entity: EntityState) => void): Promise<number> {
    await this.ensureConnected();
    const id = this.nextMessageId++;
    this.subscriptions.set(id, callback);
    await this.sendCommand(id, { id, type: 'subscribe_events', event_type: 'state_changed' });
    return id;
  }

  public async unsubscribe(subscriptionId: number): Promise<void> {
    await this.ensureConnected();
    this.subscriptions.delete(subscriptionId);
    const id = this.nextMessageId++;
    await this.sendCommand(id, { id, type: 'unsubscribe_events', subscription: subscriptionId });
  }

  public disconnect(): void {
    this.manuallyDisconnected = true;
    if (this.reconnectTimer !== undefined) clearTimeout(this.reconnectTimer);
    this.reconnectTimer = undefined;
    this.ws?.close();
    this.ws = undefined;
    this.connection = undefined;
  }

  private ensureConnected(): Promise<void> {
    this.connection ??= this.connect();
    return this.connection;
  }

  private connect(): Promise<void> {
    this.manuallyDisconnected = false;
    return new Promise((resolve, reject) => {
      const ws = this.createWebSocket(toWebSocketUrl(this.baseUrl));
      this.ws = ws;
      this.pendingAuth = { resolve, reject };

      ws.addEventListener('message', (event) => this.handleMessage(String(event.data)));
      ws.addEventListener('close', () => this.handleDisconnect());
      ws.addEventListener('error', () => this.handleDisconnect());
    });
  }

  private sendCommand(id: number, command: OutgoingCommand): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.ws) {
        reject(new Error('Home Assistant WebSocket is not connected'));
        return;
      }
      this.pendingResults.set(id, { resolve, reject });
      this.ws.send(JSON.stringify(command));
    });
  }

  private handleMessage(raw: string): void {
    const message = JSON.parse(raw) as IncomingMessage;
    switch (message.type) {
      case 'auth_required':
        this.ws?.send(JSON.stringify({ type: 'auth', access_token: this.token }));
        return;
      case 'auth_ok':
        this.reconnectAttempts = 0;
        this.pendingAuth?.resolve();
        this.pendingAuth = undefined;
        return;
      case 'auth_invalid':
        this.pendingAuth?.reject(
          new Error(`Home Assistant authentication failed: ${message.message}`),
        );
        this.pendingAuth = undefined;
        return;
      case 'result':
        this.handleResult(message);
        return;
      case 'event':
        this.handleEvent(message);
        return;
      default:
        return;
    }
  }

  private handleResult(message: ResultMessage): void {
    const pending = this.pendingResults.get(message.id);
    if (!pending) return;
    this.pendingResults.delete(message.id);
    if (message.success) {
      pending.resolve();
    } else {
      pending.reject(
        new Error(
          `Home Assistant command ${message.id} failed: ${message.error?.message ?? 'unknown error'}`,
        ),
      );
    }
  }

  private handleEvent(message: EventMessage): void {
    const callback = this.subscriptions.get(message.id);
    if (!callback) return;
    const newState = message.event.data.new_state;
    if (!newState) return;
    callback(EntityMapper.fromApiResponse(newState));
  }

  private handleDisconnect(): void {
    this.ws = undefined;
    this.connection = undefined;
    this.rejectPending(new Error('Home Assistant WebSocket connection closed'));
    if (this.manuallyDisconnected) return;
    this.scheduleReconnect();
  }

  private rejectPending(error: Error): void {
    for (const pending of this.pendingResults.values()) {
      pending.reject(error);
    }
    this.pendingResults.clear();
    this.pendingAuth?.reject(error);
    this.pendingAuth = undefined;
  }

  private scheduleReconnect(): void {
    const delay = Math.min(
      RECONNECT_BASE_DELAY_MS * 2 ** this.reconnectAttempts,
      RECONNECT_MAX_DELAY_MS,
    );
    this.reconnectAttempts += 1;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = undefined;
      void this.reconnectAndResubscribe();
    }, delay);
  }

  private async reconnectAndResubscribe(): Promise<void> {
    const callbacksToResubscribe = [...this.subscriptions.values()];
    try {
      await this.ensureConnected();
    } catch {
      this.scheduleReconnect();
      return;
    }
    this.subscriptions.clear();
    for (const callback of callbacksToResubscribe) {
      try {
        await this.subscribeToStateChanges(callback);
      } catch {
        // Best-effort: a dropped connection will trigger another reconnect cycle anyway
      }
    }
  }
}
