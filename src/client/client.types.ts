export type HomeAssistantClientOptions = {
  baseUrl: string;
  token: string;
  fetchFn?: typeof fetch;
};
