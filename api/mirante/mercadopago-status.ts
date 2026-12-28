import type { IncomingMessage, ServerResponse } from 'http';

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
}

export default function handler(_req: IncomingMessage, res: VercelResponse) {
  const token = (
    process.env.MERCADO_PAGO_ACCESS_TOKEN ||
    process.env.PIX_PSP_ACCESS_TOKEN ||
    ''
  ).trim();
  res.status(200).json({ configured: Boolean(token) });
}
