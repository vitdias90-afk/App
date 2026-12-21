export type SiteStatus = 'active' | 'building' | 'pending' | 'paused';
export type PaymentStatus = 'paid' | 'pending' | 'overdue';
export type PaymentType = 'monthly' | 'setup' | 'renewal';
export type PaymentMethod = 'pix' | 'card' | 'transfer' | 'cash';
export type DeviceBrand = 'iOS';
export type DeviceCondition = 'Lacrado' | 'Seminovo';

export interface DeviceItem {
  name: string;
  price: number;
  brand: DeviceBrand;
  storage: string;
  condition: DeviceCondition;
}

export interface ClientRecord {
  id: string;
  name: string;
  businessName: string;
  email: string;
  phone: string;
  city: string;
  document: string;
  notes: string;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PlanRecord {
  id: string;
  name: string;
  audience: string;
  monthlyPrice: number;
  setupFee: number;
  description: string;
  maxPages: number;
  includesDomain: boolean;
  includesWhatsapp: boolean;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteRecord {
  id: string;
  slug: string;
  name: string;
  category: string;
  city: string;
  neighborhood: string;
  clientId: string;
  clientName: string;
  planId: string;
  planName: string;
  status: SiteStatus;
  monthlyPrice: number;
  setupFee: number;
  nextDueDate: string;
  domain: string;
  whatsapp: string;
  address: string;
  hours: string;
  description: string;
  accentColor: string;
  coverImage: string;
  devices: DeviceItem[];
  notes: string;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PublicSiteRecord {
  slug: string;
  name: string;
  category: string;
  city: string;
  neighborhood: string;
  whatsapp: string;
  address: string;
  hours: string;
  description: string;
  accentColor: string;
  coverImage: string;
  devices: DeviceItem[];
  published: boolean;
  ownerId: string;
  updatedAt?: unknown;
}

export interface PaymentRecord {
  id: string;
  siteId: string;
  siteName: string;
  clientId: string;
  clientName: string;
  type: PaymentType;
  amount: number;
  dueDate: string;
  paidDate: string;
  status: PaymentStatus;
  method: PaymentMethod;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ReceivingAccountType = 'pix' | 'conta_corrente' | 'conta_pagamento' | 'link_pagamento';
export type PixKeyType = 'cpf' | 'cnpj' | 'email' | 'telefone' | 'aleatoria' | 'nenhuma';

export interface ReceivingAccountRecord {
  id: string;
  institutionName: string;
  accountType: ReceivingAccountType;
  holderName: string;
  document: string;
  pixKeyType: PixKeyType;
  pixKey: string;
  branch: string;
  accountNumber: string;
  notes: string;
  isDefault: boolean;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type WithdrawalStatus = 'pending' | 'completed';

export interface WithdrawalRecord {
  id: string;
  accountId: string;
  institutionName: string;
  pixKey: string;
  amount: number;
  status: WithdrawalStatus;
  requestedDate: string;
  completedDate: string;
  notes: string;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type CheckoutPaymentMethod = 'pix' | 'card' | 'boleto';
export type DeliveryType = 'pickup' | 'delivery';
export type OrderStatus = 'awaiting_payment' | 'paid' | 'shipping' | 'completed' | 'cancelled';

export interface StoreCheckoutRecord {
  slug: string;
  siteName: string;
  pixKey: string;
  pixHolder: string;
  cardPaymentUrl: string;
  boletoPaymentUrl: string;
  instructions: string;
  enabled: boolean;
  ownerId: string;
  updatedAt?: unknown;
}

export interface OrderRecord {
  id: string;
  orderCode: string;
  siteSlug: string;
  siteName: string;
  productName: string;
  productCategory: string;
  productColor: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerDocument: string;
  deliveryType: DeliveryType;
  deliveryCep: string;
  deliveryStreet: string;
  deliveryNumber: string;
  deliveryComplement: string;
  deliveryNeighborhood: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryReference: string;
  deliveryAddress: string;
  paymentMethod: CheckoutPaymentMethod;
  installments: number;
  installmentAmount: number;
  amount: number;
  status: OrderStatus;
  notes: string;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AdminSection = 'overview' | 'orders' | 'sites' | 'clients' | 'payments' | 'plans';
