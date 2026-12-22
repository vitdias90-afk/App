import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ClientRecord,
  DeviceItem,
  OrderRecord,
  OrderStatus,
  PaymentRecord,
  PlanRecord,
  PublicSiteRecord,
  ReceivingAccountRecord,
  SiteRecord,
  StoreCheckoutRecord,
  WithdrawalRecord,
} from '../types';
import { ASSET_IMAGES } from './constants';
import { db, FIRESTORE_REST_BASE, handleFirestoreError, OperationType } from './firebase';
import { addDaysIso, sanitizeId, slugify, todayIso } from './formatters';

interface FirestoreRestValue {
  stringValue?: string;
  booleanValue?: boolean;
  integerValue?: string;
  doubleValue?: number;
  nullValue?: null;
  timestampValue?: string;
  arrayValue?: { values?: FirestoreRestValue[] };
  mapValue?: { fields?: Record<string, FirestoreRestValue> };
}

function decodeFirestoreValue(value: FirestoreRestValue | undefined): unknown {
  if (!value) return undefined;
  if ('stringValue' in value) return value.stringValue;
  if ('booleanValue' in value) return value.booleanValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return value.doubleValue;
  if ('timestampValue' in value) return value.timestampValue;
  if ('nullValue' in value) return null;
  if ('arrayValue' in value) {
    return (value.arrayValue?.values ?? []).map((item) => decodeFirestoreValue(item));
  }
  if ('mapValue' in value) {
    const out: Record<string, unknown> = {};
    const fields = value.mapValue?.fields ?? {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

function isOfflineOrUnavailableError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const code = 'code' in error ? String((error as { code?: unknown }).code) : '';
  const message = 'message' in error ? String((error as { message?: unknown }).message) : '';
  const lower = message.toLowerCase();
  return (
    code === 'unavailable' ||
    code === 'deadline-exceeded' ||
    lower.includes('client is offline') ||
    lower.includes('could not reach cloud firestore')
  );
}

async function fetchPublicDocViaRest<T>(collectionName: string, docId: string): Promise<T | null> {
  try {
    const url = `${FIRESTORE_REST_BASE}/${encodeURIComponent(collectionName)}/${encodeURIComponent(docId)}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const json = (await res.json()) as { fields?: Record<string, FirestoreRestValue> };
    if (!json.fields) return null;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(json.fields)) {
      out[k] = decodeFirestoreValue(v);
    }
    return out as T;
  } catch {
    return null;
  }
}

function clampString(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

function clampNumber(val: number, min = 0, max = 1000000): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function normalizeDevices(devices: DeviceItem[]): DeviceItem[] {
  return devices
    .slice(0, 10)
    .map((d): DeviceItem => ({
      name: clampString(d.name, 80),
      price: clampNumber(d.price, 0, 100000),
      brand: 'iOS',
      storage: clampString(d.storage || '128GB', 20),
      condition: d.condition === 'Seminovo' ? 'Seminovo' : 'Lacrado',
    }))
    .filter((d) => d.name.length > 0 && d.storage.length > 0);
}

export async function checkIsAdminUser(uid: string, email: string | null | undefined, emailVerified: boolean, bootstrapEmail: string): Promise<boolean> {
  if (!emailVerified) return false;
  if (email && email.toLowerCase() === bootstrapEmail.toLowerCase()) return true;
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

function isFashionSlug(slug: string): boolean {
  const s = (slug || '').toLowerCase();
  return s.includes('doceflor') || s.includes('nanna') || s.includes('shana');
}

function isFashionCategoryText(category: string | undefined): boolean {
  const c = (category || '').toLowerCase();
  return c.includes('roupa') || c.includes('moda') || c.includes('vestido');
}

export async function fetchAllAdminData(ownerId: string): Promise<{
  clients: ClientRecord[];
  plans: PlanRecord[];
  sites: SiteRecord[];
  payments: PaymentRecord[];
  receivingAccounts: ReceivingAccountRecord[];
  withdrawals: WithdrawalRecord[];
  orders: OrderRecord[];
  storeCheckouts: StoreCheckoutRecord[];
  alreadySeeded: boolean;
}> {
  const [
    clients,
    plans,
    rawSites,
    payments,
    receivingAccounts,
    withdrawals,
    orders,
    storeCheckouts,
    seedDoc,
  ] = await Promise.all([
    listCollection<ClientRecord>('clients', ownerId),
    listCollection<PlanRecord>('plans', ownerId),
    listCollection<SiteRecord>('sites', ownerId),
    listCollection<PaymentRecord>('payments', ownerId),
    listCollection<ReceivingAccountRecord>('receivingAccounts', ownerId),
    listCollection<WithdrawalRecord>('withdrawals', ownerId),
    listCollection<OrderRecord>('orders', ownerId),
    listCollection<StoreCheckoutRecord>('storeCheckout', ownerId),
    getSeedStatus(ownerId),
  ]);

  // Migrate legacy fashion stores (lojananna/lojashana) to doceflorloja + Roupas femininas
  const sitesToMigrate = rawSites.filter(
    (s) =>
      isFashionSlug(s.slug) &&
      (s.slug !== 'doceflorloja' ||
        s.name !== 'doceflorloja' ||
        s.category.toLowerCase().includes('ios') ||
        !s.domain?.trim() ||
        s.domain.toLowerCase() === 'lojananna.vercel.app' ||
        s.coverImage !== ASSET_IMAGES.shanaVestido),
  );
  let sites = rawSites;

  if (sitesToMigrate.length > 0) {
    sites = rawSites.map((s) =>
      sitesToMigrate.some((m) => m.id === s.id)
        ? {
            ...s,
            slug: 'doceflorloja',
            name: 'doceflorloja',
            category: 'Roupas femininas',
            coverImage: ASSET_IMAGES.shanaVestido,
            domain:
              s.domain?.trim() && s.domain.toLowerCase() !== 'lojananna.vercel.app'
                ? s.domain.trim()
                : 'doceflorloja.vercel.app',
            devices: [],
          }
        : s,
    );

    try {
      const batch = writeBatch(db);
      for (const s of sitesToMigrate) {
        const nextDomain =
          s.domain?.trim() && s.domain.toLowerCase() !== 'lojananna.vercel.app'
            ? s.domain.trim()
            : 'doceflorloja.vercel.app';
        batch.update(doc(db, 'sites', s.id), {
          slug: 'doceflorloja',
          name: 'doceflorloja',
          category: 'Roupas femininas',
          coverImage: ASSET_IMAGES.shanaVestido,
          domain: nextDomain,
          devices: [],
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'publicSites', 'doceflorloja'), {
          slug: 'doceflorloja',
          name: 'doceflorloja',
          category: 'Roupas femininas',
          city: clampString(s.city, 100) || 'Cidade',
          neighborhood: clampString(s.neighborhood, 100),
          whatsapp: clampString(s.whatsapp, 40),
          address: clampString(s.address, 200),
          hours: clampString(s.hours, 120),
          description: clampString(s.description, 600),
          accentColor: /^#[0-9a-fA-F]{6}$/.test(s.accentColor) ? s.accentColor : '#2563EB',
          coverImage: ASSET_IMAGES.shanaVestido,
          devices: [],
          published: s.status === 'active',
          ownerId,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (error) {
      console.warn('Auto-migration of fashion store skipped:', error);
    }
  }

  // Migrate Bielcell stores if domain is empty or still pointing to nexus-prime-store
  const bielcellSitesToMigrate = rawSites.filter(
    (s) =>
      (s.slug === 'bielcell' || s.slug === 'bielcell-oficial' || s.slug.includes('bielcell')) &&
      (!s.domain?.trim() || s.domain.toLowerCase().includes('nexus-prime')),
  );
  if (bielcellSitesToMigrate.length > 0) {
    sites = sites.map((s) =>
      bielcellSitesToMigrate.some((m) => m.id === s.id)
        ? {
            ...s,
            domain: 'bielcell-oficial.vercel.app',
          }
        : s,
    );
    try {
      const bBatch = writeBatch(db);
      for (const bs of bielcellSitesToMigrate) {
        bBatch.update(doc(db, 'sites', bs.id), {
          domain: 'bielcell-oficial.vercel.app',
          updatedAt: serverTimestamp(),
        });
      }
      await bBatch.commit();
    } catch {
      // ignore
    }
  }

  return {
    clients,
    plans,
    sites,
    payments,
    receivingAccounts,
    withdrawals,
    orders,
    storeCheckouts,
    alreadySeeded: seedDoc,
  };
}

async function listCollection<T>(collectionName: string, ownerId: string): Promise<T[]> {
  try {
    const q = query(
      collection(db, collectionName),
      where('ownerId', '==', ownerId),
      limit(100),
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => d.data() as T);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionName);
  }
}

async function getSeedStatus(ownerId: string): Promise<boolean> {
  const path = `meta/seed_${ownerId}`;
  try {
    const snap = await getDoc(doc(db, 'meta', `seed_${ownerId}`));
    return snap.exists() && Boolean(snap.data()?.seeded);
  } catch {
    return false;
  }
}

function normalizePublicSite(data: PublicSiteRecord): PublicSiteRecord {
  if (isFashionSlug(data.slug)) {
    return {
      ...data,
      name: 'doceflorloja',
      category: 'Roupas femininas',
      coverImage: ASSET_IMAGES.shanaVestido,
      devices: [],
    };
  }
  return data;
}

async function readPublishedSiteBySlug(safeSlug: string): Promise<PublicSiteRecord | null> {
  const path = `publicSites/${safeSlug}`;
  try {
    const snap = await getDoc(doc(db, 'publicSites', safeSlug));
    if (!snap.exists()) return null;
    const data = snap.data() as PublicSiteRecord;
    return data.published ? normalizePublicSite(data) : null;
  } catch (error) {
    if (isOfflineOrUnavailableError(error)) {
      const restData = await fetchPublicDocViaRest<PublicSiteRecord>('publicSites', safeSlug);
      return restData && restData.published ? normalizePublicSite(restData) : null;
    }
    // Public read returns null cleanly on permission denial (unpublished/missing)
    console.warn('Public site unavailable:', path, error);
    return null;
  }
}

export async function fetchPublicSite(slug: string): Promise<PublicSiteRecord | null> {
  const safeSlug = slugify(slug);
  if (safeSlug.length < 3) return null;
  const direct = await readPublishedSiteBySlug(safeSlug);
  if (direct) return direct;
  if (
    safeSlug === 'doceflorloja' ||
    safeSlug === 'doce-flor-loja' ||
    safeSlug === 'lojashana' ||
    safeSlug === 'loja-shana' ||
    safeSlug === 'lojananna' ||
    safeSlug === 'loja-nanna'
  ) {
    for (const candidate of [
      'doceflorloja',
      'doce-flor-loja',
      'lojananna',
      'lojashana',
      'loja-shana',
      'loja-nanna',
    ]) {
      if (candidate !== safeSlug) {
        const alt = await readPublishedSiteBySlug(candidate);
        if (alt) return alt;
      }
    }
    return null;
  }
  if (!safeSlug.endsWith('-oficial')) {
    return readPublishedSiteBySlug(`${safeSlug}-oficial`);
  }
  return null;
}

// --- Clients ---
export type ClientInput = Omit<ClientRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>;

export async function createClient(ownerId: string, input: ClientInput): Promise<string> {
  const id = sanitizeId('cli');
  const payload = {
    id,
    name: clampString(input.name, 120) || 'Cliente',
    businessName: clampString(input.businessName, 120) || 'Loja',
    email: clampString(input.email, 160),
    phone: clampString(input.phone, 40) || '(00) 00000-0000',
    city: clampString(input.city, 100) || 'Cidade',
    document: clampString(input.document, 30),
    notes: clampString(input.notes, 500),
    ownerId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'clients', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `clients/${id}`);
  }
}

export async function updateClient(id: string, input: ClientInput): Promise<void> {
  const payload = {
    name: clampString(input.name, 120) || 'Cliente',
    businessName: clampString(input.businessName, 120) || 'Loja',
    email: clampString(input.email, 160),
    phone: clampString(input.phone, 40) || '(00) 00000-0000',
    city: clampString(input.city, 100) || 'Cidade',
    document: clampString(input.document, 30),
    notes: clampString(input.notes, 500),
    updatedAt: serverTimestamp(),
  };
  try {
    await updateDoc(doc(db, 'clients', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `clients/${id}`);
  }
}

export async function deleteClient(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'clients', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `clients/${id}`);
  }
}

// --- Plans ---
export type PlanInput = Omit<PlanRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>;

export async function createPlan(ownerId: string, input: PlanInput): Promise<string> {
  const id = sanitizeId('pln');
  const payload = {
    id,
    name: clampString(input.name, 80) || 'Plano',
    audience: clampString(input.audience, 120) || 'Lojas locais',
    monthlyPrice: clampNumber(input.monthlyPrice, 0, 1000000),
    setupFee: clampNumber(input.setupFee, 0, 1000000),
    description: clampString(input.description, 400),
    maxPages: Math.round(clampNumber(input.maxPages, 1, 50)),
    includesDomain: Boolean(input.includesDomain),
    includesWhatsapp: Boolean(input.includesWhatsapp),
    ownerId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'plans', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `plans/${id}`);
  }
}

export async function updatePlan(id: string, input: PlanInput): Promise<void> {
  const payload = {
    name: clampString(input.name, 80) || 'Plano',
    audience: clampString(input.audience, 120) || 'Lojas locais',
    monthlyPrice: clampNumber(input.monthlyPrice, 0, 1000000),
    setupFee: clampNumber(input.setupFee, 0, 1000000),
    description: clampString(input.description, 400),
    maxPages: Math.round(clampNumber(input.maxPages, 1, 50)),
    includesDomain: Boolean(input.includesDomain),
    includesWhatsapp: Boolean(input.includesWhatsapp),
    updatedAt: serverTimestamp(),
  };
  try {
    await updateDoc(doc(db, 'plans', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `plans/${id}`);
  }
}

export async function deletePlan(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'plans', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `plans/${id}`);
  }
}

// --- Sites + Public Storefront projection ---
export type SiteInput = Omit<SiteRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>;

export async function createSite(ownerId: string, input: SiteInput): Promise<string> {
  const id = sanitizeId('site');
  const rawSlug = slugify(input.slug || input.name);
  const slug = rawSlug.length >= 3 ? rawSlug : `${rawSlug || 'loja'}-${id.slice(-4)}`.slice(0, 64);
  const rawCategory = clampString(input.category, 60) || 'Apple (iOS) e iPhones';
  const category =
    isFashionSlug(slug) && rawCategory.toLowerCase().includes('ios')
      ? 'Roupas femininas'
      : rawCategory;
  const fashionStore = isFashionSlug(slug) || isFashionCategoryText(category);
  const devices = fashionStore ? [] : normalizeDevices(input.devices);
  const coverImage = fashionStore
    ? ASSET_IMAGES.shanaVestido
    : clampString(input.coverImage, 300) || ASSET_IMAGES.electronicsHero;
  const accentColor = /^#[0-9a-fA-F]{6}$/.test(input.accentColor) ? input.accentColor : '#2563EB';
  const nextDueDate = /^\d{4}-\d{2}-\d{2}$/.test(input.nextDueDate) ? input.nextDueDate : addDaysIso(30);

  const sitePayload = {
    id,
    slug,
    name: clampString(input.name, 120) || 'Loja',
    category,
    city: clampString(input.city, 100) || 'Cidade',
    neighborhood: clampString(input.neighborhood, 100),
    clientId: input.clientId,
    clientName: clampString(input.clientName, 120) || 'Cliente',
    planId: clampString(input.planId, 128),
    planName: clampString(input.planName, 80),
    status: input.status,
    monthlyPrice: clampNumber(input.monthlyPrice, 0, 1000000),
    setupFee: clampNumber(input.setupFee, 0, 1000000),
    nextDueDate,
    domain: clampString(input.domain, 160),
    whatsapp: clampString(input.whatsapp, 40),
    address: clampString(input.address, 200),
    hours: clampString(input.hours, 120),
    description: clampString(input.description, 600),
    accentColor,
    coverImage,
    devices,
    notes: clampString(input.notes, 500),
    ownerId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const publicPayload = {
    slug,
    name: sitePayload.name,
    category: sitePayload.category,
    city: sitePayload.city,
    neighborhood: sitePayload.neighborhood,
    whatsapp: sitePayload.whatsapp,
    address: sitePayload.address,
    hours: sitePayload.hours,
    description: sitePayload.description,
    accentColor: sitePayload.accentColor,
    coverImage: sitePayload.coverImage,
    devices: sitePayload.devices,
    published: sitePayload.status === 'active',
    ownerId,
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'sites', id), sitePayload);
    batch.set(doc(db, 'publicSites', slug), publicPayload);
    await batch.commit();
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `sites/${id}`);
  }
}

export async function updateSite(
  id: string,
  oldSlug: string,
  ownerId: string,
  input: SiteInput,
): Promise<void> {
  const rawSlug = slugify(input.slug || input.name);
  const slug = rawSlug.length >= 3 ? rawSlug : oldSlug;
  const rawCategory = clampString(input.category, 60) || 'Apple (iOS) e iPhones';
  const category =
    isFashionSlug(slug) && rawCategory.toLowerCase().includes('ios')
      ? 'Roupas femininas'
      : rawCategory;
  const fashionStore = isFashionSlug(slug) || isFashionCategoryText(category);
  const devices = fashionStore ? [] : normalizeDevices(input.devices);
  const coverImage = fashionStore
    ? ASSET_IMAGES.shanaVestido
    : clampString(input.coverImage, 300) || ASSET_IMAGES.electronicsHero;
  const accentColor = /^#[0-9a-fA-F]{6}$/.test(input.accentColor) ? input.accentColor : '#2563EB';
  const nextDueDate = /^\d{4}-\d{2}-\d{2}$/.test(input.nextDueDate) ? input.nextDueDate : addDaysIso(30);

  const sitePayload = {
    slug,
    name: clampString(input.name, 120) || 'Loja',
    category,
    city: clampString(input.city, 100) || 'Cidade',
    neighborhood: clampString(input.neighborhood, 100),
    clientId: input.clientId,
    clientName: clampString(input.clientName, 120) || 'Cliente',
    planId: clampString(input.planId, 128),
    planName: clampString(input.planName, 80),
    status: input.status,
    monthlyPrice: clampNumber(input.monthlyPrice, 0, 1000000),
    setupFee: clampNumber(input.setupFee, 0, 1000000),
    nextDueDate,
    domain: clampString(input.domain, 160),
    whatsapp: clampString(input.whatsapp, 40),
    address: clampString(input.address, 200),
    hours: clampString(input.hours, 120),
    description: clampString(input.description, 600),
    accentColor,
    coverImage,
    devices,
    notes: clampString(input.notes, 500),
    updatedAt: serverTimestamp(),
  };

  const publicPayload = {
    slug,
    name: sitePayload.name,
    category: sitePayload.category,
    city: sitePayload.city,
    neighborhood: sitePayload.neighborhood,
    whatsapp: sitePayload.whatsapp,
    address: sitePayload.address,
    hours: sitePayload.hours,
    description: sitePayload.description,
    accentColor: sitePayload.accentColor,
    coverImage: sitePayload.coverImage,
    devices: sitePayload.devices,
    published: sitePayload.status === 'active',
    ownerId,
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'sites', id), sitePayload);
    if (slug !== oldSlug) {
      batch.delete(doc(db, 'publicSites', oldSlug));
      batch.set(doc(db, 'publicSites', slug), publicPayload);
    } else {
      batch.set(doc(db, 'publicSites', slug), publicPayload);
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `sites/${id}`);
  }
}

export async function deleteSite(id: string, slug: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'sites', id));
    if (slug) {
      batch.delete(doc(db, 'publicSites', slug));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `sites/${id}`);
  }
}

// --- Payments ---
export type PaymentInput = Omit<PaymentRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>;

export async function createPayment(ownerId: string, input: PaymentInput): Promise<string> {
  const id = sanitizeId('pay');
  const dueDate = /^\d{4}-\d{2}-\d{2}$/.test(input.dueDate) ? input.dueDate : todayIso();
  const paidDate =
    input.status === 'paid'
      ? /^\d{4}-\d{2}-\d{2}$/.test(input.paidDate)
        ? input.paidDate
        : todayIso()
      : '';

  const payload = {
    id,
    siteId: input.siteId,
    siteName: clampString(input.siteName, 120) || 'Site',
    clientId: input.clientId,
    clientName: clampString(input.clientName, 120) || 'Cliente',
    type: input.type,
    amount: clampNumber(input.amount, 0, 1000000),
    dueDate,
    paidDate,
    status: input.status,
    method: input.method,
    ownerId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'payments', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `payments/${id}`);
  }
}

export async function updatePayment(id: string, input: PaymentInput): Promise<void> {
  const dueDate = /^\d{4}-\d{2}-\d{2}$/.test(input.dueDate) ? input.dueDate : todayIso();
  const paidDate =
    input.status === 'paid'
      ? /^\d{4}-\d{2}-\d{2}$/.test(input.paidDate)
        ? input.paidDate
        : todayIso()
      : '';
  const payload = {
    siteName: clampString(input.siteName, 120) || 'Site',
    clientName: clampString(input.clientName, 120) || 'Cliente',
    type: input.type,
    amount: clampNumber(input.amount, 0, 1000000),
    dueDate,
    paidDate,
    status: input.status,
    method: input.method,
    updatedAt: serverTimestamp(),
  };
  try {
    await updateDoc(doc(db, 'payments', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `payments/${id}`);
  }
}

export async function deletePayment(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'payments', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `payments/${id}`);
  }
}

// --- Receiving Accounts ---
export type ReceivingAccountInput = Omit<
  ReceivingAccountRecord,
  'id' | 'ownerId' | 'createdAt' | 'updatedAt'
>;

export async function createReceivingAccount(
  ownerId: string,
  input: ReceivingAccountInput,
  existingAccounts: ReceivingAccountRecord[],
): Promise<string> {
  const id = sanitizeId('acc');
  const shouldBeDefault = existingAccounts.length === 0 || Boolean(input.isDefault);
  const payload = {
    id,
    institutionName: clampString(input.institutionName, 80) || 'Instituição',
    accountType: input.accountType,
    holderName: clampString(input.holderName, 120) || 'Titular',
    document: clampString(input.document, 30),
    pixKeyType: input.pixKeyType,
    pixKey: clampString(input.pixKey, 200),
    branch: clampString(input.branch, 20),
    accountNumber: clampString(input.accountNumber, 40),
    notes: clampString(input.notes, 300),
    isDefault: shouldBeDefault,
    ownerId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    if (shouldBeDefault) {
      for (const acc of existingAccounts) {
        if (acc.isDefault) {
          batch.update(doc(db, 'receivingAccounts', acc.id), {
            isDefault: false,
            updatedAt: serverTimestamp(),
          });
        }
      }
    }
    batch.set(doc(db, 'receivingAccounts', id), payload);
    await batch.commit();
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `receivingAccounts/${id}`);
  }
}

export async function updateReceivingAccount(
  id: string,
  input: ReceivingAccountInput,
  existingAccounts: ReceivingAccountRecord[],
): Promise<void> {
  const shouldBeDefault = Boolean(input.isDefault);
  const payload = {
    institutionName: clampString(input.institutionName, 80) || 'Instituição',
    accountType: input.accountType,
    holderName: clampString(input.holderName, 120) || 'Titular',
    document: clampString(input.document, 30),
    pixKeyType: input.pixKeyType,
    pixKey: clampString(input.pixKey, 200),
    branch: clampString(input.branch, 20),
    accountNumber: clampString(input.accountNumber, 40),
    notes: clampString(input.notes, 300),
    isDefault: shouldBeDefault,
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    if (shouldBeDefault) {
      for (const acc of existingAccounts) {
        if (acc.id !== id && acc.isDefault) {
          batch.update(doc(db, 'receivingAccounts', acc.id), {
            isDefault: false,
            updatedAt: serverTimestamp(),
          });
        }
      }
    }
    batch.update(doc(db, 'receivingAccounts', id), payload);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `receivingAccounts/${id}`);
  }
}

export async function setDefaultReceivingAccount(
  id: string,
  existingAccounts: ReceivingAccountRecord[],
): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const acc of existingAccounts) {
      const nextDefault = acc.id === id;
      if (acc.isDefault !== nextDefault) {
        batch.update(doc(db, 'receivingAccounts', acc.id), {
          isDefault: nextDefault,
          updatedAt: serverTimestamp(),
        });
      }
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `receivingAccounts/${id}`);
  }
}

export async function deleteReceivingAccount(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'receivingAccounts', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `receivingAccounts/${id}`);
  }
}

// --- Withdrawals ---
export type WithdrawalInput = Omit<WithdrawalRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>;

export async function createWithdrawal(ownerId: string, input: WithdrawalInput): Promise<string> {
  const id = sanitizeId('wdw');
  const requestedDate = /^\d{4}-\d{2}-\d{2}$/.test(input.requestedDate)
    ? input.requestedDate
    : todayIso();
  const completedDate =
    input.status === 'completed'
      ? /^\d{4}-\d{2}-\d{2}$/.test(input.completedDate)
        ? input.completedDate
        : todayIso()
      : '';

  const payload = {
    id,
    accountId: input.accountId,
    institutionName: clampString(input.institutionName, 80) || 'Instituição',
    pixKey: clampString(input.pixKey, 200),
    amount: Math.max(0.01, clampNumber(input.amount, 0.01, 1000000)),
    status: input.status,
    requestedDate,
    completedDate,
    notes: clampString(input.notes, 300),
    ownerId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'withdrawals', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `withdrawals/${id}`);
  }
}

export async function completeWithdrawal(id: string, notes: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'withdrawals', id), {
      status: 'completed',
      completedDate: todayIso(),
      notes: clampString(notes, 300),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `withdrawals/${id}`);
  }
}

export async function deleteWithdrawal(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'withdrawals', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `withdrawals/${id}`);
  }
}

// --- Store Checkout Config & Public Orders ---
function normalizeHttpsUrl(url: string | undefined): string {
  const cleaned = clampString(url, 300);
  if (!cleaned) return '';
  return /^https:\/\/.+/i.test(cleaned) ? cleaned : '';
}

function generateOrderCode(siteSlug: string): string {
  const prefix =
    siteSlug
      .replace(/[^a-zA-Z0-9]/g, '')
      .slice(0, 2)
      .toUpperCase() || 'VG';
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const tail = Date.now().toString(36).slice(-2).toUpperCase();
  return `${prefix}-${rand}${tail}`.slice(0, 24);
}

export async function fetchStoreCheckout(slug: string): Promise<StoreCheckoutRecord | null> {
  const safeSlug = slugify(slug);
  if (safeSlug.length < 3) return null;
  try {
    const snap = await getDoc(doc(db, 'storeCheckout', safeSlug));
    if (!snap.exists()) return null;
    const data = snap.data() as StoreCheckoutRecord;
    return data.enabled ? data : null;
  } catch (error) {
    if (isOfflineOrUnavailableError(error)) {
      const restData = await fetchPublicDocViaRest<StoreCheckoutRecord>('storeCheckout', safeSlug);
      return restData && restData.enabled ? restData : null;
    }
    // Public read returns null cleanly if not yet configured or disabled
    return null;
  }
}

export type StoreCheckoutInput = Omit<StoreCheckoutRecord, 'ownerId' | 'updatedAt'>;

export async function saveStoreCheckout(
  ownerId: string,
  input: StoreCheckoutInput,
): Promise<void> {
  const slug = slugify(input.slug);
  const payload = {
    slug,
    siteName: clampString(input.siteName, 120) || 'Loja',
    pixKey: clampString(input.pixKey, 200),
    pixHolder: clampString(input.pixHolder, 120),
    cardPaymentUrl: normalizeHttpsUrl(input.cardPaymentUrl),
    boletoPaymentUrl: normalizeHttpsUrl(input.boletoPaymentUrl),
    instructions: clampString(input.instructions, 300),
    enabled: Boolean(input.enabled),
    ownerId,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'storeCheckout', slug), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `storeCheckout/${slug}`);
  }
}

export type OrderInput = Omit<
  OrderRecord,
  'id' | 'orderCode' | 'status' | 'notes' | 'createdAt' | 'updatedAt'
>;

const ALLOWED_INSTALLMENTS = new Set([1, 10, 12, 18, 24]);

export async function createOrder(input: OrderInput): Promise<{ id: string; orderCode: string }> {
  const id = sanitizeId('ord');
  const orderCode = generateOrderCode(input.siteSlug);
  const safeInstallments = ALLOWED_INSTALLMENTS.has(Number(input.installments))
    ? Number(input.installments)
    : 1;
  const safeAmount = Math.max(0.01, clampNumber(input.amount, 0.01, 100000));
  const safeInstallmentAmount = clampNumber(input.installmentAmount, 0, 100000);

  const payload = {
    id,
    orderCode,
    siteSlug: slugify(input.siteSlug),
    siteName: clampString(input.siteName, 120) || 'Loja',
    productName: clampString(input.productName, 120) || 'iPhone',
    productCategory: clampString(input.productCategory, 60) || 'iPhone',
    productColor: clampString(input.productColor, 60) || 'Padrão',
    customerName: clampString(input.customerName, 120),
    customerPhone: clampString(input.customerPhone, 30),
    customerEmail: clampString(input.customerEmail, 160),
    customerDocument: clampString(input.customerDocument, 30),
    deliveryType: input.deliveryType === 'delivery' ? 'delivery' : 'pickup',
    deliveryCep: input.deliveryType === 'delivery' ? clampString(input.deliveryCep, 12) : '',
    deliveryStreet: input.deliveryType === 'delivery' ? clampString(input.deliveryStreet, 160) : '',
    deliveryNumber: input.deliveryType === 'delivery' ? clampString(input.deliveryNumber, 20) : '',
    deliveryComplement:
      input.deliveryType === 'delivery' ? clampString(input.deliveryComplement, 80) : '',
    deliveryNeighborhood:
      input.deliveryType === 'delivery' ? clampString(input.deliveryNeighborhood, 100) : '',
    deliveryCity: input.deliveryType === 'delivery' ? clampString(input.deliveryCity, 100) : '',
    deliveryState:
      input.deliveryType === 'delivery'
        ? clampString(input.deliveryState, 2).toUpperCase()
        : '',
    deliveryReference:
      input.deliveryType === 'delivery' ? clampString(input.deliveryReference, 160) : '',
    deliveryAddress:
      input.deliveryType === 'delivery' ? clampString(input.deliveryAddress, 400) : '',
    paymentMethod: input.paymentMethod,
    installments: safeInstallments,
    installmentAmount: safeInstallmentAmount,
    amount: safeAmount,
    status: 'awaiting_payment' as OrderStatus,
    notes: '',
    ownerId: input.ownerId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'orders', id), payload);
    return { id, orderCode };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${id}`);
  }
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  notes: string,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'orders', id), {
      status,
      notes: clampString(notes, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${id}`);
  }
}

export async function deleteOrder(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'orders', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `orders/${id}`);
  }
}

// --- Explicit one-time demo seed for Apple (iOS) stores (<= 10 docs) ---
export async function seedExampleElectronicsStores(ownerId: string): Promise<void> {
  const seedRef = doc(db, 'meta', `seed_${ownerId}`);
  try {
    const already = await getDoc(seedRef);
    if (already.exists() && already.data()?.seeded) {
      return;
    }

    const batch = writeBatch(db);
    const ts = serverTimestamp();

    const planId1 = 'pln_essencial_tech';
    const planId2 = 'pln_pro_tech';
    batch.set(doc(db, 'plans', planId1), {
      id: planId1,
      name: 'Vitrine Essencial',
      audience: 'Para revendedores individuais',
      monthlyPrice: 149,
      setupFee: 690,
      description: 'Página única com catálogo de até 10 iPhones, filtro por condição e botão de WhatsApp.',
      maxPages: 1,
      includesDomain: false,
      includesWhatsapp: true,
      ownerId,
      createdAt: ts,
      updatedAt: ts,
    });
    batch.set(doc(db, 'plans', planId2), {
      id: planId2,
      name: 'Loja Profissional',
      audience: 'Para lojas físicas consolidadas',
      monthlyPrice: 249,
      setupFee: 1190,
      description: 'Domínio próprio, atualização mensal de tabela de preços, catálogo completo iOS e suporte prioritário.',
      maxPages: 4,
      includesDomain: true,
      includesWhatsapp: true,
      ownerId,
      createdAt: ts,
      updatedAt: ts,
    });

    const cli1 = 'cli_primecell';
    const cli2 = 'cli_icenter';
    batch.set(doc(db, 'clients', cli1), {
      id: cli1,
      name: 'Rafael Mendes',
      businessName: 'PrimeCell Importados',
      email: 'contato@primecell.example',
      phone: '(11) 98821-4402',
      city: 'Campinas',
      document: '38.124.900/0001-12',
      notes: 'Foco em iPhones lacrados e seminovos revisados.',
      ownerId,
      createdAt: ts,
      updatedAt: ts,
    });
    batch.set(doc(db, 'clients', cli2), {
      id: cli2,
      name: 'Camila Ferreira',
      businessName: 'iCenter Sorocaba',
      email: 'vendas@icentersorocaba.example',
      phone: '(19) 99142-7730',
      city: 'Sorocaba',
      document: '41.552.018/0001-65',
      notes: 'Entrega em domicílio na região e aceita troca de iPhone.',
      ownerId,
      createdAt: ts,
      updatedAt: ts,
    });

    const site1Devices: DeviceItem[] = [
      { name: 'iPhone 16 Pro Max', price: 7890, brand: 'iOS', storage: '256GB', condition: 'Lacrado' },
      { name: 'iPhone 16 Pro', price: 6890, brand: 'iOS', storage: '256GB', condition: 'Lacrado' },
      { name: 'iPhone 15', price: 4290, brand: 'iOS', storage: '128GB', condition: 'Lacrado' },
      { name: 'iPhone 14 Pro', price: 4190, brand: 'iOS', storage: '256GB', condition: 'Seminovo' },
      { name: 'iPhone 13 Pro', price: 3290, brand: 'iOS', storage: '256GB', condition: 'Seminovo' },
    ];

    const site2Devices: DeviceItem[] = [
      { name: 'iPhone 16', price: 5490, brand: 'iOS', storage: '128GB', condition: 'Lacrado' },
      { name: 'iPhone 15 Pro', price: 5690, brand: 'iOS', storage: '256GB', condition: 'Seminovo' },
      { name: 'iPhone 14', price: 3150, brand: 'iOS', storage: '128GB', condition: 'Seminovo' },
      { name: 'iPhone 13', price: 2790, brand: 'iOS', storage: '128GB', condition: 'Seminovo' },
    ];

    const site1Id = 'site_primecell';
    const site1Slug = 'primecell-importados';
    batch.set(doc(db, 'sites', site1Id), {
      id: site1Id,
      slug: site1Slug,
      name: 'PrimeCell Importados',
      category: 'Apple (iOS) e iPhones',
      city: 'Campinas',
      neighborhood: 'Cambuí',
      clientId: cli1,
      clientName: 'Rafael Mendes',
      planId: planId2,
      planName: 'Loja Profissional',
      status: 'active',
      monthlyPrice: 249,
      setupFee: 1190,
      nextDueDate: addDaysIso(12),
      domain: 'primecellcampinas.com.br',
      whatsapp: '11988214402',
      address: 'Rua Coronel Quirino, 1140 - Cambuí',
      hours: 'Seg a Sáb · 09h às 19h',
      description: 'Aparelhos Apple (iOS) com procedência garantida, nota fiscal, garantia de 1 ano para lacrados e parcelamento em até 12x.',
      accentColor: '#0F172A',
      coverImage: ASSET_IMAGES.electronicsHero,
      devices: site1Devices,
      notes: 'Atualizar tabela de seminovos toda segunda-feira.',
      ownerId,
      createdAt: ts,
      updatedAt: ts,
    });
    batch.set(doc(db, 'publicSites', site1Slug), {
      slug: site1Slug,
      name: 'PrimeCell Importados',
      category: 'Apple (iOS) e iPhones',
      city: 'Campinas',
      neighborhood: 'Cambuí',
      whatsapp: '11988214402',
      address: 'Rua Coronel Quirino, 1140 - Cambuí',
      hours: 'Seg a Sáb · 09h às 19h',
      description: 'Aparelhos Apple (iOS) com procedência garantida, nota fiscal, garantia de 1 ano para lacrados e parcelamento em até 12x.',
      accentColor: '#0F172A',
      coverImage: ASSET_IMAGES.electronicsHero,
      devices: site1Devices,
      published: true,
      ownerId,
      updatedAt: ts,
    });

    const site2Id = 'site_icenter';
    const site2Slug = 'icenter-sorocaba';
    batch.set(doc(db, 'sites', site2Id), {
      id: site2Id,
      slug: site2Slug,
      name: 'iCenter Sorocaba',
      category: 'Apple (iOS) e iPhones',
      city: 'Sorocaba',
      neighborhood: 'Centro',
      clientId: cli2,
      clientName: 'Camila Ferreira',
      planId: planId1,
      planName: 'Vitrine Essencial',
      status: 'active',
      monthlyPrice: 149,
      setupFee: 690,
      nextDueDate: addDaysIso(24),
      domain: '',
      whatsapp: '19991427730',
      address: 'Av. Barão de Tatuí, 520 - Centro',
      hours: 'Seg a Sex · 09h às 18h30',
      description: 'Especialistas exclusivos em iPhones lacrados e seminovos revisados. Recebemos seu aparelho iOS na troca com avaliação na hora.',
      accentColor: '#2563EB',
      coverImage: ASSET_IMAGES.iphoneShowcase,
      devices: site2Devices,
      notes: 'Cliente solicitou destaque para seminovos com bateria acima de 90%.',
      ownerId,
      createdAt: ts,
      updatedAt: ts,
    });
    batch.set(doc(db, 'publicSites', site2Slug), {
      slug: site2Slug,
      name: 'iCenter Sorocaba',
      category: 'Apple (iOS) e iPhones',
      city: 'Sorocaba',
      neighborhood: 'Centro',
      whatsapp: '19991427730',
      address: 'Av. Barão de Tatuí, 520 - Centro',
      hours: 'Seg a Sex · 09h às 18h30',
      description: 'Especialistas exclusivos em iPhones lacrados e seminovos revisados. Recebemos seu aparelho iOS na troca com avaliação na hora.',
      accentColor: '#2563EB',
      coverImage: ASSET_IMAGES.iphoneShowcase,
      devices: site2Devices,
      published: true,
      ownerId,
      updatedAt: ts,
    });

    batch.set(doc(db, 'payments', 'pay_seed_1'), {
      id: 'pay_seed_1',
      siteId: site1Id,
      siteName: 'PrimeCell Importados',
      clientId: cli1,
      clientName: 'Rafael Mendes',
      type: 'monthly',
      amount: 249,
      dueDate: addDaysIso(-18),
      paidDate: addDaysIso(-18),
      status: 'paid',
      method: 'pix',
      ownerId,
      createdAt: ts,
      updatedAt: ts,
    });
    batch.set(doc(db, 'payments', 'pay_seed_2'), {
      id: 'pay_seed_2',
      siteId: site2Id,
      siteName: 'iCenter Sorocaba',
      clientId: cli2,
      clientName: 'Camila Ferreira',
      type: 'monthly',
      amount: 149,
      dueDate: addDaysIso(5),
      paidDate: '',
      status: 'pending',
      method: 'pix',
      ownerId,
      createdAt: ts,
      updatedAt: ts,
    });

    batch.set(seedRef, {
      seeded: true,
      ownerId,
      seededAt: ts,
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'meta/seed');
  }
}
