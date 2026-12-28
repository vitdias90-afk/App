import type { IncomingMessage, ServerResponse } from 'http';

interface VercelRequest extends IncomingMessage {
  method?: string;
  body?: unknown;
  headers: IncomingMessage['headers'];
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
}

interface CheckoutItemInput {
  name?: unknown;
  size?: unknown;
  qty?: unknown;
  unitPrice?: unknown;
}

function getSafeOrigin(req: VercelRequest): string {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'nexus-prime-store.vercel.app')
    .split(',')[0]
    .trim();
  const proto = String(req.headers['x-forwarded-proto'] || 'https')
    .split(',')[0]
    .trim();
  const safeProto = proto === 'http' ? 'http' : 'https';
  if (!/^[a-z0-9.-]+(:\d+)?$/i.test(host)) {
    return 'https://nexus-prime-store.vercel.app';
  }
  return `${safeProto}://${host}`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método não permitido.' });
    return;
  }

  const token = (
    process.env.MERCADO_PAGO_ACCESS_TOKEN ||
    process.env.PIX_PSP_ACCESS_TOKEN ||
    ''
  ).trim();

  if (!token) {
    res.status(503).json({
      configured: false,
      error:
        'Configure MERCADO_PAGO_ACCESS_TOKEN nas variáveis de ambiente da Vercel para ativar o checkout automático no cartão.',
    });
    return;
  }

  let rawBody: Record<string, unknown> = {};
  if (typeof req.body === 'string') {
    try {
      rawBody = JSON.parse(req.body || '{}') as Record<string, unknown>;
    } catch {
      res.status(400).json({ error: 'Corpo da requisição inválido.' });
      return;
    }
  } else {
    rawBody = (req.body ?? {}) as Record<string, unknown>;
  }

  const rawItems = Array.isArray(rawBody.items) ? (rawBody.items as CheckoutItemInput[]) : [];
  if (rawItems.length === 0 || rawItems.length > 50) {
    res.status(400).json({ error: 'Carrinho inválido para gerar pagamento.' });
    return;
  }

  const sanitizedItems: {
    title: string;
    quantity: number;
    currency_id: 'BRL';
    unit_price: number;
  }[] = [];

  for (const item of rawItems) {
    const qty = Math.floor(Number(item.qty));
    const unitPrice = Number(Number(item.unitPrice).toFixed(2));
    if (!Number.isFinite(qty) || qty < 1 || qty > 500) {
      res.status(400).json({ error: 'Quantidade inválida no carrinho.' });
      return;
    }
    if (!Number.isFinite(unitPrice) || unitPrice < 15 || unitPrice > 500) {
      res.status(400).json({ error: 'Valor de produto inválido.' });
      return;
    }
    const baseName = String(item.name || 'Polo Mirante').trim().slice(0, 80);
    const size = String(item.size || '').trim().slice(0, 12);
    sanitizedItems.push({
      title: size ? `${baseName} (${size})` : baseName,
      quantity: qty,
      currency_id: 'BRL',
      unit_price: unitPrice,
    });
  }

  const shippingCost = Number(Number(rawBody.shippingCost ?? 0).toFixed(2));
  if (Number.isFinite(shippingCost) && shippingCost > 0 && shippingCost <= 500) {
    sanitizedItems.push({
      title: 'Frete Mirante',
      quantity: 1,
      currency_id: 'BRL',
      unit_price: shippingCost,
    });
  }

  const rawOrderCode = String(rawBody.orderCode || `MIR-${Date.now()}`).trim();
  const orderCode = /^[A-Z0-9-]{4,32}$/i.test(rawOrderCode) ? rawOrderCode : `MIR-${Date.now()}`;

  const customer = (rawBody.customer ?? {}) as { name?: unknown; email?: unknown };
  const payerName = String(customer.name || 'Cliente Mirante').trim().slice(0, 80);
  const rawEmail = String(customer.email || '').trim().slice(0, 120);
  const payerEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail) ? rawEmail : undefined;

  const origin = getSafeOrigin(req);
  const backUrlBase = `${origin}/mirante`;

  try {
    const mpRes = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-Idempotency-Key': orderCode,
      },
      body: JSON.stringify({
        items: sanitizedItems,
        external_reference: orderCode,
        statement_descriptor: 'MIRANTE OFICIAL',
        payer: payerEmail ? { name: payerName, email: payerEmail } : { name: payerName },
        payment_methods: {
          installments: 12,
        },
        back_urls: {
          success: `${backUrlBase}?pagamento=aprovado&pedido=${encodeURIComponent(orderCode)}`,
          failure: `${backUrlBase}?pagamento=falha&pedido=${encodeURIComponent(orderCode)}`,
          pending: `${backUrlBase}?pagamento=pendente&pedido=${encodeURIComponent(orderCode)}`,
        },
        auto_return: 'approved',
      }),
    });

    const data = (await mpRes.json()) as {
      id?: string;
      init_point?: string;
      message?: string;
    };

    const initPoint = String(data.init_point || '').trim();
    const isSafeMpUrl =
      /^https:\/\/([a-z0-9-]+\.)*mercadopago\.com(\.br)?\//i.test(initPoint);

    if (!mpRes.ok || !isSafeMpUrl) {
      res.status(502).json({
        configured: true,
        error: data.message || 'Não foi possível criar a sessão no Mercado Pago.',
      });
      return;
    }

    res.status(200).json({
      configured: true,
      preferenceId: String(data.id || ''),
      initPoint,
    });
  } catch (err) {
    res.status(502).json({
      configured: true,
      error: err instanceof Error ? err.message : 'Falha ao conectar com o Mercado Pago.',
    });
  }
}
