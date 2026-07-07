import { HomeAssistantClient } from './client.service';

function mockFetch(response: Partial<Response>): jest.Mock {
  return jest.fn().mockResolvedValue(response);
}

describe('HomeAssistantClient', () => {
  describe('createInstance', () => {
    it('creates a HomeAssistantClient instance', () => {
      expect(
        HomeAssistantClient.createInstance({ baseUrl: 'https://ha.example.com', token: 'token' }),
      ).toBeInstanceOf(HomeAssistantClient);
    });
  });

  describe('get', () => {
    it('sends a GET request with the auth header and returns the parsed JSON', async () => {
      const fetchFn = mockFetch({ ok: true, json: () => Promise.resolve({ hello: 'world' }) });
      const client = new HomeAssistantClient('https://ha.example.com', 'token', fetchFn as never);

      const result = await client.get('/api/states');

      expect(result).toEqual({ hello: 'world' });
      expect(fetchFn).toHaveBeenCalledWith('https://ha.example.com/api/states', {
        method: 'GET',
        headers: {
          Authorization: 'Bearer token',
          'Content-Type': 'application/json',
        },
      });
    });

    it('strips a trailing slash from the base URL', async () => {
      const fetchFn = mockFetch({ ok: true, json: () => Promise.resolve({}) });
      const client = new HomeAssistantClient('https://ha.example.com/', 'token', fetchFn as never);

      await client.get('/api/states');

      expect(fetchFn.mock.calls[0][0]).toBe('https://ha.example.com/api/states');
    });

    it('returns undefined when the response is not ok', async () => {
      const fetchFn = mockFetch({ ok: false });
      const client = new HomeAssistantClient('https://ha.example.com', 'token', fetchFn as never);

      const result = await client.get('/api/states');

      expect(result).toBeUndefined();
    });
  });

  describe('post', () => {
    it('sends a POST request with a JSON-stringified body', async () => {
      const fetchFn = mockFetch({ ok: true, json: () => Promise.resolve({ ok: true }) });
      const client = new HomeAssistantClient('https://ha.example.com', 'token', fetchFn as never);

      const result = await client.post('/api/services/light/turn_on', {
        entity_id: 'light.living_room',
      });

      expect(result).toEqual({ ok: true });
      expect(fetchFn).toHaveBeenCalledWith('https://ha.example.com/api/services/light/turn_on', {
        method: 'POST',
        body: JSON.stringify({ entity_id: 'light.living_room' }),
        headers: {
          Authorization: 'Bearer token',
          'Content-Type': 'application/json',
        },
      });
    });

    it('sends no body when none is provided', async () => {
      const fetchFn = mockFetch({ ok: true, json: () => Promise.resolve({}) });
      const client = new HomeAssistantClient('https://ha.example.com', 'token', fetchFn as never);

      await client.post('/api/services/light/turn_on');

      expect(fetchFn.mock.calls[0][1]).toMatchObject({ body: undefined });
    });

    it('returns undefined when the response is not ok', async () => {
      const fetchFn = mockFetch({ ok: false });
      const client = new HomeAssistantClient('https://ha.example.com', 'token', fetchFn as never);

      const result = await client.post('/api/services/light/turn_on');

      expect(result).toBeUndefined();
    });
  });

  describe('postText', () => {
    it('sends a POST request and returns the response body as text', async () => {
      const fetchFn = mockFetch({ ok: true, text: () => Promise.resolve('21.5') });
      const client = new HomeAssistantClient('https://ha.example.com', 'token', fetchFn as never);

      const result = await client.postText('/api/template', {
        template: '{{ states("sensor.living_room_temperature") }}',
      });

      expect(result).toBe('21.5');
      expect(fetchFn).toHaveBeenCalledWith('https://ha.example.com/api/template', {
        method: 'POST',
        body: JSON.stringify({ template: '{{ states("sensor.living_room_temperature") }}' }),
        headers: {
          Authorization: 'Bearer token',
          'Content-Type': 'application/json',
        },
      });
    });

    it('sends no body when none is provided', async () => {
      const fetchFn = mockFetch({ ok: true, text: () => Promise.resolve('') });
      const client = new HomeAssistantClient('https://ha.example.com', 'token', fetchFn as never);

      await client.postText('/api/template');

      expect(fetchFn.mock.calls[0][1]).toMatchObject({ body: undefined });
    });

    it('returns undefined when the response is not ok', async () => {
      const fetchFn = mockFetch({ ok: false });
      const client = new HomeAssistantClient('https://ha.example.com', 'token', fetchFn as never);

      const result = await client.postText('/api/template', { template: '{{ 1 + 1 }}' });

      expect(result).toBeUndefined();
    });
  });
});
