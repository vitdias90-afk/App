import QRCode from 'qrcode';

function stripAccents(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9 .\-@_+]/g, '');
}

function tlv(id: string, value: string): string {
  const len = String(value.length).padStart(2, '0');
  return `${id}${len}${value}`;
}

function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export interface PixEmvInput {
  pixKey: string;
  merchantName: string;
  merchantCity: string;
  amount: number;
  txid: string;
}

/**
 * Gera um código EMV Pix ("Copia e Cola" BR Code oficial BCB) com CRC16-CCITT válido.
 */
export function buildPixEmvPayload(input: PixEmvInput): string {
  const cleanKey = input.pixKey.trim().slice(0, 77);
  const cleanName = (stripAccents(input.merchantName).trim() || 'IMPERIOWIN').slice(0, 25);
  const cleanCity = (stripAccents(input.merchantCity).trim() || 'SAO PAULO').slice(0, 15);
  const cleanTxid =
    input.txid.replace(/[^a-zA-Z0-9]/g, '').slice(0, 25) || 'DEPOSITO';
  const safeAmount = Math.max(1, Math.min(50000, Number(input.amount) || 1)).toFixed(2);

  const merchantAccountInfo = tlv(
    '26',
    tlv('00', 'br.gov.bcb.pix') + tlv('01', cleanKey),
  );

  const additionalData = tlv('62', tlv('05', cleanTxid));

  const bodyWithoutCrc =
    tlv('00', '01') +
    merchantAccountInfo +
    tlv('52', '0000') +
    tlv('53', '986') +
    tlv('54', safeAmount) +
    tlv('58', 'BR') +
    tlv('59', cleanName) +
    tlv('60', cleanCity) +
    additionalData +
    '6304';

  const checksum = crc16Ccitt(bodyWithoutCrc);
  return `${bodyWithoutCrc}${checksum}`;
}

export async function generatePixQrDataUrl(payload: string): Promise<string> {
  return QRCode.toDataURL(payload, {
    width: 240,
    margin: 2,
    color: {
      dark: '#090B10',
      light: '#FFFFFF',
    },
  });
}
