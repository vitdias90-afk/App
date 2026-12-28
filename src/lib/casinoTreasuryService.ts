import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, FIRESTORE_REST_BASE, handleFirestoreError, OperationType } from './firebase';
import { sanitizeId } from './formatters';

export type PixKeyType = 'cpf' | 'cnpj' | 'email' | 'telefone' | 'aleatoria';
export type CasinoDepositStatus = 'pending_pix' | 'confirmed' | 'cancelled';
export type CasinoPlayerWithdrawalStatus = 'pending' | 'paid' | 'rejected';
export type CasinoTreasuryWithdrawalStatus = 'processing' | 'completed' | 'cancelled';
export type CasinoGatewayMode = 'manual_pix' | 'psp_api';

export interface CasinoGatewayConfigRecord {
  id: string;
  enabled: boolean;
  brandName: string;
  pixKeyType: PixKeyType;
  pixKey: string;
  pixHolder: string;
  pixCity: string;
  bankName: string;
  minDeposit: number;
  maxDeposit: number;
  gatewayMode: CasinoGatewayMode;
  ownerId: string;
  updatedAt?: string;
}

export interface CasinoDepositRecord {
  id: string;
  referenceCode: string;
  playerId: string;
  playerName: string;
  playerContact: string;
  amount: number;
  bonusAmount: number;
  method: string;
  pixCopyPaste: string;
  status: CasinoDepositStatus;
  adminNotes: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CasinoPlayerWithdrawalRecord {
  id: string;
  playerId: string;
  playerName: string;
  pixKey: string;
  amount: number;
  status: CasinoPlayerWithdrawalStatus;
  adminNotes: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CasinoTreasuryWithdrawalRecord {
  id: string;
  amount: number;
  pixKeyType: PixKeyType;
  pixKey: string;
  recipientName: string;
  bankName: string;
  status: CasinoTreasuryWithdrawalStatus;
  notes: string;
  ownerId: string;
  createdAt?: string;
  updatedAt?: string;
}

function clampStr(val: string | undefined, max: number, fallback = ''): string {
  const s = (val ?? '').trim().slice(0, max);
  return s || fallback;
}

function clampNum(val: number, min: number, max: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Number(Math.min(max, Math.max(min, n)).toFixed(2));
}

function formatTimestamp(val: unknown): string {
  if (!val) return '';
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null && 'seconds' in val) {
    const sec = Number((val as { seconds?: unknown }).seconds);
    if (Number.isFinite(sec)) return new Date(sec * 1000).toISOString();
  }
  return '';
}

function mapDoc<T>(id: string, data: Record<string, unknown>): T {
  return {
    ...data,
    id,
    createdAt: formatTimestamp(data.createdAt),
    updatedAt: formatTimestamp(data.updatedAt),
  } as T;
}

export async function fetchPublicCasinoGatewayConfig(): Promise<CasinoGatewayConfigRecord | null> {
  const path = 'casino_gateway_config/default';
  try {
    const snap = await getDoc(doc(db, 'casino_gateway_config', 'default'));
    if (snap.exists()) {
      const data = snap.data() as Record<string, unknown>;
      if (data.enabled === true) {
        return mapDoc<CasinoGatewayConfigRecord>(snap.id, data);
      }
    }
    return null;
  } catch {
    // Public fallback via REST when Firestore client isn't signed in or offline check hits
    try {
      const res = await fetch(`${FIRESTORE_REST_BASE}/casino_gateway_config/default`);
      if (!res.ok) return null;
      const json = (await res.json()) as {
        fields?: Record<string, { stringValue?: string; booleanValue?: boolean; doubleValue?: number; integerValue?: string }>;
      };
      if (!json.fields) return null;
      const f = json.fields;
      if (!f.enabled?.booleanValue) return null;
      return {
        id: f.id?.stringValue || 'default',
        enabled: true,
        brandName: f.brandName?.stringValue || 'luck833',
        pixKeyType: (f.pixKeyType?.stringValue as PixKeyType) || 'aleatoria',
        pixKey: f.pixKey?.stringValue || '',
        pixHolder: f.pixHolder?.stringValue || 'Tesouraria',
        pixCity: f.pixCity?.stringValue || 'SAO PAULO',
        bankName: f.bankName?.stringValue || 'Pix',
        minDeposit: Number(f.minDeposit?.doubleValue ?? f.minDeposit?.integerValue ?? 10),
        maxDeposit: Number(f.maxDeposit?.doubleValue ?? f.maxDeposit?.integerValue ?? 25000),
        gatewayMode: (f.gatewayMode?.stringValue as CasinoGatewayMode) || 'manual_pix',
        ownerId: f.ownerId?.stringValue || '',
      };
    } catch {
      void path;
      return null;
    }
  }
}

export async function saveCasinoGatewayConfig(
  ownerId: string,
  input: Omit<CasinoGatewayConfigRecord, 'id' | 'ownerId' | 'updatedAt'>,
): Promise<void> {
  const path = 'casino_gateway_config/default';
  const ref = doc(db, 'casino_gateway_config', 'default');
  const minDeposit = clampNum(input.minDeposit, 5, 1000);
  const maxDeposit = clampNum(Math.max(minDeposit, input.maxDeposit), minDeposit, 50000);
  const payload = {
    id: 'default',
    enabled: Boolean(input.enabled),
    brandName: clampStr(input.brandName, 60, 'luck833'),
    pixKeyType: input.pixKeyType,
    pixKey: clampStr(input.pixKey, 140, ''),
    pixHolder: clampStr(input.pixHolder, 80, 'Administrador'),
    pixCity: clampStr(input.pixCity, 40, 'SAO PAULO'),
    bankName: clampStr(input.bankName, 60, 'Pix'),
    minDeposit,
    maxDeposit,
    gatewayMode: input.gatewayMode === 'psp_api' ? 'psp_api' : 'manual_pix',
    ownerId,
    updatedAt: serverTimestamp(),
  };

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      const { id: _id, ownerId: _ownerId, ...updateFields } = payload;
      await updateDoc(ref, updateFields);
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitPlayerDeposit(input: {
  playerId: string;
  playerName: string;
  playerContact: string;
  amount: number;
  bonusAmount: number;
  method: string;
  pixCopyPaste: string;
  referenceCode?: string;
}): Promise<string> {
  const id = sanitizeId(`dep_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const path = `casino_deposits/${id}`;
  const referenceCode = clampStr(
    input.referenceCode || `DEP${String(Date.now()).slice(-7)}`,
    32,
    'DEP0001',
  );
  const payload = {
    id,
    referenceCode,
    playerId: clampStr(input.playerId, 40, '250744218'),
    playerName: clampStr(input.playerName, 80, 'Jogador'),
    playerContact: clampStr(input.playerContact, 80, ''),
    amount: clampNum(input.amount, 5, 50000),
    bonusAmount: clampNum(input.bonusAmount, 0, 100000),
    method: clampStr(input.method, 40, 'Pix Instantâneo'),
    pixCopyPaste: clampStr(input.pixCopyPaste, 400, ''),
    status: 'pending_pix' as const,
    adminNotes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'casino_deposits', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitPlayerWithdrawal(input: {
  playerId: string;
  playerName: string;
  pixKey: string;
  amount: number;
}): Promise<string> {
  const id = sanitizeId(`pwd_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const path = `casino_player_withdrawals/${id}`;
  const payload = {
    id,
    playerId: clampStr(input.playerId, 40, '250744218'),
    playerName: clampStr(input.playerName, 80, 'Jogador'),
    pixKey: clampStr(input.pixKey, 140, 'Não informada'),
    amount: clampNum(input.amount, 5, 50000),
    status: 'pending' as const,
    adminNotes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'casino_player_withdrawals', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllCasinoTreasuryData(ownerId: string): Promise<{
  config: CasinoGatewayConfigRecord | null;
  deposits: CasinoDepositRecord[];
  playerWithdrawals: CasinoPlayerWithdrawalRecord[];
  treasuryWithdrawals: CasinoTreasuryWithdrawalRecord[];
}> {
  let config: CasinoGatewayConfigRecord | null = null;
  try {
    const snap = await getDoc(doc(db, 'casino_gateway_config', 'default'));
    if (snap.exists()) {
      config = mapDoc<CasinoGatewayConfigRecord>(snap.id, snap.data() as Record<string, unknown>);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'casino_gateway_config/default');
  }

  let deposits: CasinoDepositRecord[] = [];
  try {
    const q = query(
      collection(db, 'casino_deposits'),
      orderBy('createdAt', 'desc'),
      limit(150),
    );
    const snap = await getDocs(q);
    deposits = snap.docs.map((d) => mapDoc<CasinoDepositRecord>(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'casino_deposits');
  }

  let playerWithdrawals: CasinoPlayerWithdrawalRecord[] = [];
  try {
    const q = query(
      collection(db, 'casino_player_withdrawals'),
      orderBy('createdAt', 'desc'),
      limit(150),
    );
    const snap = await getDocs(q);
    playerWithdrawals = snap.docs.map((d) =>
      mapDoc<CasinoPlayerWithdrawalRecord>(d.id, d.data() as Record<string, unknown>),
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'casino_player_withdrawals');
  }

  let treasuryWithdrawals: CasinoTreasuryWithdrawalRecord[] = [];
  try {
    const q = query(
      collection(db, 'casino_treasury_withdrawals'),
      where('ownerId', '==', ownerId),
      limit(150),
    );
    const snap = await getDocs(q);
    treasuryWithdrawals = snap.docs
      .map((d) => mapDoc<CasinoTreasuryWithdrawalRecord>(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'casino_treasury_withdrawals');
  }

  return { config, deposits, playerWithdrawals, treasuryWithdrawals };
}

export async function createAdminManualDeposit(input: {
  playerId: string;
  playerName: string;
  playerContact: string;
  amount: number;
  bonusAmount: number;
  method: string;
  status: 'pending_pix' | 'confirmed';
  adminNotes: string;
}): Promise<string> {
  const id = sanitizeId(`dep_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const path = `casino_deposits/${id}`;
  const payload = {
    id,
    referenceCode: `ADM${String(Date.now()).slice(-7)}`,
    playerId: clampStr(input.playerId, 40, '250744218'),
    playerName: clampStr(input.playerName, 80, 'Jogador'),
    playerContact: clampStr(input.playerContact, 80, ''),
    amount: clampNum(input.amount, 5, 50000),
    bonusAmount: clampNum(input.bonusAmount, 0, 100000),
    method: clampStr(input.method, 40, 'Pix Manual'),
    pixCopyPaste: '',
    status: input.status,
    adminNotes: clampStr(input.adminNotes, 300, ''),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'casino_deposits', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCasinoDepositStatus(
  id: string,
  status: CasinoDepositStatus,
  adminNotes: string,
): Promise<void> {
  const path = `casino_deposits/${id}`;
  try {
    await updateDoc(doc(db, 'casino_deposits', id), {
      status,
      adminNotes: clampStr(adminNotes, 300, ''),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCasinoDeposit(id: string): Promise<void> {
  const path = `casino_deposits/${id}`;
  try {
    await deleteDoc(doc(db, 'casino_deposits', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateCasinoPlayerWithdrawalStatus(
  id: string,
  status: CasinoPlayerWithdrawalStatus,
  adminNotes: string,
): Promise<void> {
  const path = `casino_player_withdrawals/${id}`;
  try {
    await updateDoc(doc(db, 'casino_player_withdrawals', id), {
      status,
      adminNotes: clampStr(adminNotes, 300, ''),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createAdminTreasuryWithdrawal(
  ownerId: string,
  input: {
    amount: number;
    pixKeyType: PixKeyType;
    pixKey: string;
    recipientName: string;
    bankName: string;
    status: CasinoTreasuryWithdrawalStatus;
    notes: string;
  },
): Promise<string> {
  const id = sanitizeId(`twd_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const path = `casino_treasury_withdrawals/${id}`;
  const payload = {
    id,
    amount: clampNum(input.amount, 0.01, 500000),
    pixKeyType: input.pixKeyType,
    pixKey: clampStr(input.pixKey, 140, 'Chave não informada'),
    recipientName: clampStr(input.recipientName, 100, 'Administrador'),
    bankName: clampStr(input.bankName, 60, 'Pix'),
    status: input.status,
    notes: clampStr(input.notes, 300, ''),
    ownerId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'casino_treasury_withdrawals', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAdminTreasuryWithdrawalStatus(
  id: string,
  status: CasinoTreasuryWithdrawalStatus,
  notes: string,
): Promise<void> {
  const path = `casino_treasury_withdrawals/${id}`;
  try {
    await updateDoc(doc(db, 'casino_treasury_withdrawals', id), {
      status,
      notes: clampStr(notes, 300, ''),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAdminTreasuryWithdrawal(id: string): Promise<void> {
  const path = `casino_treasury_withdrawals/${id}`;
  try {
    await deleteDoc(doc(db, 'casino_treasury_withdrawals', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
