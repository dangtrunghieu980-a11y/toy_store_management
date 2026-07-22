import { ApiError } from './http';

export interface CustomerPayload {
  name: string;
  phone: string;
  email: string;
  address: string;
}

export interface EmployeePayload {
  name: string;
  role: string;
  phone: string;
  salary: number;
}

export interface ToyPayload {
  name: string;
  category: string;
  main_category: string;
  age_group: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
}

export interface OrderItemPayload {
  toy_id: number;
  quantity: number;
}

export interface OrderPayload {
  customer_id: number;
  items: OrderItemPayload[];
  total_price: number;
  recipient_name: string;
  recipient_phone: string;
  shipping_address: string;
  note: string;
  payment_method: 'cod' | 'online';
}

export interface OrderUpdatePayload {
  status?: string;
  recipient_name?: string;
  recipient_phone?: string;
  shipping_address?: string;
  note?: string;
  payment_status?: 'Paid' | 'Unpaid';
}

const VIETNAM_LOCATION_KEYWORDS = [
  'viet nam',
  'vietnam',
  'ha noi',
  'hanoi',
  'ho chi minh',
  'tp hcm',
  'tphcm',
  'sai gon',
  'saigon',
  'da nang',
  'danang',
  'hai phong',
  'haiphong',
  'can tho',
  'angiang',
  'an giang',
  'ba ria',
  'bac giang',
  'bac kan',
  'bac lieu',
  'bac ninh',
  'ben tre',
  'binh duong',
  'binh dinh',
  'binh phuoc',
  'binh thuan',
  'ca mau',
  'cao bang',
  'dak lak',
  'dak nong',
  'dien bien',
  'dong nai',
  'dong thap',
  'gia lai',
  'ha giang',
  'ha nam',
  'ha tinh',
  'hai duong',
  'hau giang',
  'hoa binh',
  'hung yen',
  'khanh hoa',
  'kien giang',
  'kon tum',
  'lai chau',
  'lam dong',
  'lang son',
  'lao cai',
  'long an',
  'nam dinh',
  'nghe an',
  'ninh binh',
  'ninh thuan',
  'phu tho',
  'phu yen',
  'quang binh',
  'quang nam',
  'quang ngai',
  'quang ninh',
  'quang tri',
  'soc trang',
  'son la',
  'tay ninh',
  'thai binh',
  'thai nguyen',
  'thanh hoa',
  'thua thien hue',
  'hue',
  'tien giang',
  'tra vinh',
  'tuyen quang',
  'vinh long',
  'vinh phuc',
  'yen bai',
  'phuong',
  'quan ',
  'huyen',
  'xa ',
  'thi tran',
  'thi xa',
  'thanh pho',
];

function normalizeVietnameseText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function asString(value: unknown, field: string) {
  if (typeof value !== 'string') {
    throw new ApiError(`${field} phai la chuoi`, 400);
  }

  const trimmed = value.trim();
  if (!trimmed) {
    throw new ApiError(`${field} khong duoc de trong`, 400);
  }

  return trimmed;
}

function asOptionalString(value: unknown, fallback: string, field: string) {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }

  return asString(value, field);
}

function asNumber(value: unknown, field: string, min = 0) {
  const num = typeof value === 'number' ? value : Number(value);

  if (!Number.isFinite(num)) {
    throw new ApiError(`${field} phai la so`, 400);
  }

  if (num < min) {
    throw new ApiError(`${field} phai lon hon hoac bang ${min}`, 400);
  }

  return num;
}

function asVietnamAddress(value: unknown, field: string) {
  const address = asString(value, field);
  const normalized = normalizeVietnameseText(address);
  const isVietnamAddress = VIETNAM_LOCATION_KEYWORDS.some((keyword) => normalized.includes(keyword));

  if (!isVietnamAddress) {
    throw new ApiError(`${field} phai thuoc pham vi giao hang tai Viet Nam`, 400);
  }

  return address;
}

function asPaymentMethod(value: unknown) {
  if (value === undefined || value === null || value === '') {
    return 'cod' as const;
  }

  if (value === 'cod' || value === 'online') {
    return value;
  }

  throw new ApiError('Phuong thuc thanh toan khong hop le', 400);
}

function asOrderStatus(value: unknown) {
  const status = asString(value, 'Trang thai');

  if (status === 'Pending' || status === 'Completed' || status === 'Cancelled') {
    return status;
  }

  throw new ApiError('Trang thai don hang khong hop le', 400);
}

export function validateCustomer(body: unknown): CustomerPayload {
  const payload = body as Record<string, unknown>;

  return {
    name: asString(payload?.name, 'Ten khach hang'),
    phone: asString(payload?.phone, 'So dien thoai'),
    email: asString(payload?.email, 'Email'),
    address: asString(payload?.address, 'Dia chi'),
  };
}

export function validateEmployee(body: unknown): EmployeePayload {
  const payload = body as Record<string, unknown>;

  return {
    name: asString(payload?.name, 'Ten nhan vien'),
    role: asString(payload?.role, 'Chuc vu'),
    phone: asString(payload?.phone, 'So dien thoai'),
    salary: asNumber(payload?.salary, 'Luong', 0),
  };
}

export function validateToy(body: unknown): ToyPayload {
  const payload = body as Record<string, unknown>;

  return {
    name: asString(payload?.name, 'Ten san pham'),
    category: asString(payload?.category, 'Danh muc phu'),
    main_category: asOptionalString(payload?.main_category, 'Do choi giao duc', 'Danh muc chinh'),
    age_group: asOptionalString(payload?.age_group, '3-6 tuoi', 'Do tuoi'),
    description: asOptionalString(payload?.description, '', 'Mo ta san pham'),
    price: asNumber(payload?.price, 'Gia', 0),
    stock: Math.floor(asNumber(payload?.stock, 'So luong ton', 0)),
    imageUrl: asOptionalString(
      payload?.imageUrl,
      'https://images.unsplash.com/photo-1596461404969-9ce20c71c738?w=400&q=60',
      'Anh san pham'
    ),
  };
}

export function validateOrder(body: unknown): OrderPayload {
  const payload = body as Record<string, unknown>;
  const rawItems = Array.isArray(payload?.items) ? payload.items : [];

  const items = rawItems.map((item, index) => {
    const row = item as Record<string, unknown>;

    return {
      toy_id: Math.floor(asNumber(row?.toy_id, `San pham #${index + 1}`, 1)),
      quantity: Math.floor(asNumber(row?.quantity, `So luong #${index + 1}`, 1)),
    };
  });

  if (items.length === 0) {
    throw new ApiError('Don hang phai co it nhat mot san pham', 400);
  }

  return {
    customer_id: Math.floor(asNumber(payload?.customer_id, 'Khach hang', 1)),
    items,
    total_price: asNumber(payload?.total_price, 'Tong tien', 0),
    recipient_name: asString(payload?.recipient_name, 'Nguoi nhan'),
    recipient_phone: asString(payload?.recipient_phone, 'So dien thoai nhan hang'),
    shipping_address: asVietnamAddress(payload?.shipping_address, 'Dia chi giao hang'),
    note: asOptionalString(payload?.note, '', 'Ghi chu'),
    payment_method: asPaymentMethod(payload?.payment_method),
  };
}

export function asPaymentStatus(val: unknown): 'Paid' | 'Unpaid' {
  if (val === 'Paid' || val === 'Unpaid') return val;
  if (typeof val === 'string') {
    const s = val.trim().toLowerCase();
    if (s === 'paid' || s === 'da thanh toan' || s === 'đã thanh toán') return 'Paid';
    if (s === 'unpaid' || s === 'chua thanh toan' || s === 'chưa thanh toán') return 'Unpaid';
  }
  throw new ApiError('Trạng thái thanh toán không hợp lệ', 400);
}

export function validateOrderUpdate(body: unknown): OrderUpdatePayload {
  const payload = body as Record<string, unknown>;
  const update: OrderUpdatePayload = {};

  if (payload?.status !== undefined) {
    update.status = asOrderStatus(payload.status);
  }
  if (payload?.recipient_name !== undefined) {
    update.recipient_name = asString(payload.recipient_name, 'Nguoi nhan');
  }
  if (payload?.recipient_phone !== undefined) {
    update.recipient_phone = asString(payload.recipient_phone, 'So dien thoai nhan hang');
  }
  if (payload?.shipping_address !== undefined) {
    update.shipping_address = asVietnamAddress(payload.shipping_address, 'Dia chi giao hang');
  }
  if (payload?.note !== undefined) {
    update.note = asOptionalString(payload.note, '', 'Ghi chu');
  }
  if (payload?.payment_status !== undefined) {
    update.payment_status = asPaymentStatus(payload.payment_status);
  }

  if (Object.keys(update).length === 0) {
    throw new ApiError('Khong co du lieu can cap nhat', 400);
  }

  return update;
}
