import type { IncomingMessage, ServerResponse, RequestListener } from 'node:http';
export declare function json(res: ServerResponse, status: number, body: unknown): void;
export declare function jsonError(res: ServerResponse, error: unknown): void;
export declare function readBody(req: IncomingMessage): Promise<Record<string, unknown>>;
export declare function jsonRoute(method: 'GET' | 'POST', handler: RequestListener): RequestListener;
