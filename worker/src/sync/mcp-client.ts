/** Minimal stateless MCP client: one JSON-RPC tools/call per request, result parsed from its text. */
export type ToolCaller = <T>(name: string, args?: Record<string, unknown>) => Promise<T>;

export class ToolError extends Error {}

export function mcpCaller(url: string, key: string, fetcher: typeof fetch = fetch): ToolCaller {
  let id = 0;
  return async <T>(name: string, args: Record<string, unknown> = {}): Promise<T> => {
    const response = await fetcher(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: ++id, method: 'tools/call', params: { name, arguments: args } }),
    });
    if (!response.ok) throw new ToolError(`${name}: HTTP ${response.status}`);
    const body = (await response.json()) as { result?: { isError?: boolean; content?: { text?: string }[] }; error?: { message: string } };
    const text = body.result?.content?.[0]?.text;
    if (body.error || body.result?.isError || text === undefined) throw new ToolError(`${name}: ${body.error?.message ?? text ?? 'empty result'}`);
    return JSON.parse(text) as T;
  };
}
