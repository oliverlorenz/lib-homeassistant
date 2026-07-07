import type { HomeAssistantClientOptions } from './client.types';

export class HomeAssistantClient {
  public static createInstance(options: HomeAssistantClientOptions): HomeAssistantClient {
    return new HomeAssistantClient(options.baseUrl, options.token, options.fetchFn);
  }

  constructor(
    private readonly baseUrl: string,
    private readonly token: string,
    private readonly fetchFn: typeof fetch = fetch,
  ) {}

  public get<T>(path: string): Promise<T | undefined> {
    return this.request<T>(path, { method: 'GET' });
  }

  public post<T>(path: string, body?: unknown): Promise<T | undefined> {
    return this.request<T>(path, {
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  }

  private async request<T>(path: string, init: RequestInit): Promise<T | undefined> {
    const url = `${this.baseUrl.replace(/\/$/, '')}${path}`;
    const response = await this.fetchFn(url, {
      ...init,
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
      },
    });
    if (!response.ok) return undefined;
    return (await response.json()) as T;
  }
}
