export type HomeAssistantWebSocketClientOptions = {
  baseUrl: string;
  token: string;
  createWebSocket?: (url: string) => WebSocket;
};
