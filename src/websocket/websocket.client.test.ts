import { mockEntityState, mockRawEntityState } from '../entity/entity.mocks';
import { HomeAssistantWebSocketClient } from './websocket.client';

type FakeListener = (event: { data?: string }) => void;

class FakeWebSocket {
  public readonly sentMessages: unknown[] = [];
  public closed = false;
  private readonly listeners: Record<'message' | 'close' | 'error', FakeListener[]> = {
    message: [],
    close: [],
    error: [],
  };

  public addEventListener(type: 'message' | 'close' | 'error', listener: FakeListener): void {
    this.listeners[type].push(listener);
  }

  public send(data: string): void {
    this.sentMessages.push(JSON.parse(data));
  }

  public close(): void {
    this.closed = true;
    this.emit('close', {});
  }

  public emitMessage(payload: unknown): void {
    this.emit('message', { data: JSON.stringify(payload) });
  }

  public emitClose(): void {
    this.emit('close', {});
  }

  private emit(type: 'message' | 'close' | 'error', event: { data?: string }): void {
    this.listeners[type].forEach((listener) => listener(event));
  }
}

async function flushMicrotasks(): Promise<void> {
  for (let i = 0; i < 5; i++) {
    await Promise.resolve();
  }
}

function authenticate(ws: FakeWebSocket): void {
  ws.emitMessage({ type: 'auth_required' });
  ws.emitMessage({ type: 'auth_ok' });
}

function createClient(...sockets: FakeWebSocket[]): {
  client: HomeAssistantWebSocketClient;
  createWebSocket: jest.Mock;
} {
  const queue = [...sockets];
  const createWebSocket = jest.fn((_url: string): WebSocket => {
    const next = queue.shift();
    if (!next) throw new Error('No fake socket queued for this connection attempt');
    return next as never;
  });
  const client = new HomeAssistantWebSocketClient(
    'https://ha.example.com',
    'token',
    createWebSocket,
  );
  return { client, createWebSocket };
}

describe('HomeAssistantWebSocketClient', () => {
  describe('createInstance', () => {
    it('creates a HomeAssistantWebSocketClient instance', () => {
      expect(
        HomeAssistantWebSocketClient.createInstance({
          baseUrl: 'https://ha.example.com',
          token: 'token',
          createWebSocket: () => new FakeWebSocket() as never,
        }),
      ).toBeInstanceOf(HomeAssistantWebSocketClient);
    });
  });

  describe('subscribeToStateChanges', () => {
    it('connects, authenticates, subscribes, and returns the subscription id', async () => {
      const ws = new FakeWebSocket();
      const { client, createWebSocket } = createClient(ws);

      const subscribePromise = client.subscribeToStateChanges(jest.fn());
      authenticate(ws);
      await flushMicrotasks();
      ws.emitMessage({ type: 'result', id: 1, success: true });

      await expect(subscribePromise).resolves.toBe(1);
      expect(createWebSocket).toHaveBeenCalledWith('wss://ha.example.com/api/websocket');
      expect(ws.sentMessages).toEqual([
        { type: 'auth', access_token: 'token' },
        { id: 1, type: 'subscribe_events', event_type: 'state_changed' },
      ]);
    });

    it('invokes the callback with the mapped entity when a state_changed event arrives', async () => {
      const ws = new FakeWebSocket();
      const { client } = createClient(ws);
      const callback = jest.fn();

      const subscribePromise = client.subscribeToStateChanges(callback);
      authenticate(ws);
      await flushMicrotasks();
      ws.emitMessage({ type: 'result', id: 1, success: true });
      await subscribePromise;

      ws.emitMessage({
        type: 'event',
        id: 1,
        event: {
          event_type: 'state_changed',
          data: {
            entity_id: 'light.living_room',
            old_state: null,
            new_state: mockRawEntityState,
          },
        },
      });

      expect(callback).toHaveBeenCalledWith(mockEntityState);
    });

    it('does not invoke the callback when new_state is null', async () => {
      const ws = new FakeWebSocket();
      const { client } = createClient(ws);
      const callback = jest.fn();

      const subscribePromise = client.subscribeToStateChanges(callback);
      authenticate(ws);
      await flushMicrotasks();
      ws.emitMessage({ type: 'result', id: 1, success: true });
      await subscribePromise;

      ws.emitMessage({
        type: 'event',
        id: 1,
        event: {
          event_type: 'state_changed',
          data: {
            entity_id: 'light.living_room',
            old_state: mockRawEntityState,
            new_state: null,
          },
        },
      });

      expect(callback).not.toHaveBeenCalled();
    });

    it('ignores events for a subscription id it does not know about', async () => {
      const ws = new FakeWebSocket();
      const { client } = createClient(ws);
      const callback = jest.fn();

      const subscribePromise = client.subscribeToStateChanges(callback);
      authenticate(ws);
      await flushMicrotasks();
      ws.emitMessage({ type: 'result', id: 1, success: true });
      await subscribePromise;

      ws.emitMessage({
        type: 'event',
        id: 999,
        event: {
          event_type: 'state_changed',
          data: {
            entity_id: 'light.living_room',
            old_state: null,
            new_state: mockRawEntityState,
          },
        },
      });

      expect(callback).not.toHaveBeenCalled();
    });

    it('rejects when authentication fails', async () => {
      const ws = new FakeWebSocket();
      const { client } = createClient(ws);

      const subscribePromise = client.subscribeToStateChanges(jest.fn());
      ws.emitMessage({ type: 'auth_required' });
      ws.emitMessage({ type: 'auth_invalid', message: 'invalid token' });

      await expect(subscribePromise).rejects.toThrow(
        'Home Assistant authentication failed: invalid token',
      );
    });

    it('rejects when the subscribe command fails', async () => {
      const ws = new FakeWebSocket();
      const { client } = createClient(ws);

      const subscribePromise = client.subscribeToStateChanges(jest.fn());
      authenticate(ws);
      await flushMicrotasks();
      ws.emitMessage({
        type: 'result',
        id: 1,
        success: false,
        error: { code: 'unknown_error', message: 'boom' },
      });

      await expect(subscribePromise).rejects.toThrow('Home Assistant command 1 failed: boom');
    });

    it('rejects when the subscribe command fails without an error message', async () => {
      const ws = new FakeWebSocket();
      const { client } = createClient(ws);

      const subscribePromise = client.subscribeToStateChanges(jest.fn());
      authenticate(ws);
      await flushMicrotasks();
      ws.emitMessage({ type: 'result', id: 1, success: false });

      await expect(subscribePromise).rejects.toThrow(
        'Home Assistant command 1 failed: unknown error',
      );
    });

    it('reuses an in-flight connection for concurrent subscriptions', async () => {
      const ws = new FakeWebSocket();
      const { client, createWebSocket } = createClient(ws);

      const firstSubscribe = client.subscribeToStateChanges(jest.fn());
      const secondSubscribe = client.subscribeToStateChanges(jest.fn());
      authenticate(ws);
      await flushMicrotasks();
      ws.emitMessage({ type: 'result', id: 1, success: true });
      ws.emitMessage({ type: 'result', id: 2, success: true });

      await expect(firstSubscribe).resolves.toBe(1);
      await expect(secondSubscribe).resolves.toBe(2);
      expect(createWebSocket).toHaveBeenCalledTimes(1);
    });

    it('rejects the command when the connection drops right after authenticating', async () => {
      jest.useFakeTimers();
      try {
        const ws = new FakeWebSocket();
        const { client } = createClient(ws);

        const subscribePromise = client.subscribeToStateChanges(jest.fn());
        authenticate(ws);
        ws.emitClose();

        await expect(subscribePromise).rejects.toThrow('Home Assistant WebSocket is not connected');
      } finally {
        jest.useRealTimers();
      }
    });

    it('ignores incoming messages of an unrecognized type', async () => {
      const ws = new FakeWebSocket();
      const { client } = createClient(ws);

      const subscribePromise = client.subscribeToStateChanges(jest.fn());
      ws.emitMessage({ type: 'auth_required' });
      ws.emitMessage({ type: 'pong', id: 1 });
      ws.emitMessage({ type: 'auth_ok' });
      await flushMicrotasks();
      ws.emitMessage({ type: 'result', id: 1, success: true });

      await expect(subscribePromise).resolves.toBe(1);
    });
  });

  describe('unsubscribe', () => {
    it('sends unsubscribe_events for the given subscription id and stops delivering events', async () => {
      const ws = new FakeWebSocket();
      const { client } = createClient(ws);
      const callback = jest.fn();

      const subscribePromise = client.subscribeToStateChanges(callback);
      authenticate(ws);
      await flushMicrotasks();
      ws.emitMessage({ type: 'result', id: 1, success: true });
      const subscriptionId = await subscribePromise;

      const unsubscribePromise = client.unsubscribe(subscriptionId);
      await flushMicrotasks();
      ws.emitMessage({ type: 'result', id: 2, success: true });
      await unsubscribePromise;

      expect(ws.sentMessages).toContainEqual({
        id: 2,
        type: 'unsubscribe_events',
        subscription: 1,
      });

      ws.emitMessage({
        type: 'event',
        id: 1,
        event: {
          event_type: 'state_changed',
          data: {
            entity_id: 'light.living_room',
            old_state: null,
            new_state: mockRawEntityState,
          },
        },
      });

      expect(callback).not.toHaveBeenCalled();
    });

    it('rejects an in-flight unsubscribe when the connection drops before the result arrives', async () => {
      jest.useFakeTimers();
      try {
        const ws = new FakeWebSocket();
        const { client } = createClient(ws);

        const subscribePromise = client.subscribeToStateChanges(jest.fn());
        authenticate(ws);
        await flushMicrotasks();
        ws.emitMessage({ type: 'result', id: 1, success: true });
        const subscriptionId = await subscribePromise;

        const unsubscribePromise = client.unsubscribe(subscriptionId);
        await flushMicrotasks();
        ws.emitClose();

        await expect(unsubscribePromise).rejects.toThrow(
          'Home Assistant WebSocket connection closed',
        );
      } finally {
        jest.useRealTimers();
      }
    });
  });

  describe('disconnect', () => {
    it('closes the connection and prevents automatic reconnects', async () => {
      jest.useFakeTimers();
      try {
        const ws = new FakeWebSocket();
        const { client, createWebSocket } = createClient(ws);

        const subscribePromise = client.subscribeToStateChanges(jest.fn());
        authenticate(ws);
        await flushMicrotasks();
        ws.emitMessage({ type: 'result', id: 1, success: true });
        await subscribePromise;

        client.disconnect();

        expect(ws.closed).toBe(true);

        await jest.advanceTimersByTimeAsync(60_000);

        expect(createWebSocket).toHaveBeenCalledTimes(1);
      } finally {
        jest.useRealTimers();
      }
    });
  });

  describe('automatic reconnect', () => {
    it('reconnects after a disconnect and re-subscribes active subscriptions', async () => {
      jest.useFakeTimers();
      try {
        const firstWs = new FakeWebSocket();
        const secondWs = new FakeWebSocket();
        const { client, createWebSocket } = createClient(firstWs, secondWs);
        const callback = jest.fn();

        const subscribePromise = client.subscribeToStateChanges(callback);
        authenticate(firstWs);
        await flushMicrotasks();
        firstWs.emitMessage({ type: 'result', id: 1, success: true });
        await subscribePromise;

        firstWs.emitClose();
        await flushMicrotasks();

        await jest.advanceTimersByTimeAsync(1000);
        await flushMicrotasks();

        expect(createWebSocket).toHaveBeenCalledTimes(2);
        expect(createWebSocket).toHaveBeenLastCalledWith('wss://ha.example.com/api/websocket');

        authenticate(secondWs);
        await flushMicrotasks();

        expect(secondWs.sentMessages).toContainEqual({
          id: 2,
          type: 'subscribe_events',
          event_type: 'state_changed',
        });

        secondWs.emitMessage({ type: 'result', id: 2, success: true });
        await flushMicrotasks();

        secondWs.emitMessage({
          type: 'event',
          id: 2,
          event: {
            event_type: 'state_changed',
            data: {
              entity_id: 'light.living_room',
              old_state: null,
              new_state: mockRawEntityState,
            },
          },
        });

        expect(callback).toHaveBeenCalledWith(mockEntityState);
      } finally {
        jest.useRealTimers();
      }
    });

    it('backs off exponentially across repeated failed reconnect attempts', async () => {
      jest.useFakeTimers();
      try {
        const firstWs = new FakeWebSocket();
        const secondWs = new FakeWebSocket();
        const thirdWs = new FakeWebSocket();
        const { client, createWebSocket } = createClient(firstWs, secondWs, thirdWs);

        const subscribePromise = client.subscribeToStateChanges(jest.fn());
        authenticate(firstWs);
        await flushMicrotasks();
        firstWs.emitMessage({ type: 'result', id: 1, success: true });
        await subscribePromise;

        firstWs.emitClose();
        await flushMicrotasks();
        await jest.advanceTimersByTimeAsync(1000);
        await flushMicrotasks();

        expect(createWebSocket).toHaveBeenCalledTimes(2);

        secondWs.emitClose();
        await flushMicrotasks();

        await jest.advanceTimersByTimeAsync(1999);
        await flushMicrotasks();
        expect(createWebSocket).toHaveBeenCalledTimes(2);

        await jest.advanceTimersByTimeAsync(1);
        await flushMicrotasks();
        expect(createWebSocket).toHaveBeenCalledTimes(3);
      } finally {
        jest.useRealTimers();
      }
    });
  });
});
