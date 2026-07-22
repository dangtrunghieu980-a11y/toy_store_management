/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";

interface Toy {
  id: string;
  name: string;
  category: string;
  main_category: string;
  age_group: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  created_at?: string;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
}

interface Employee {
  id: string;
  name: string;
  role: string;
  phone: string;
  salary: number;
}

interface Order {
  id: string;
  items: Array<{
    id: string;
    toy_id: string;
    toy_name: string;
    toy_description: string;
    toy_category: string;
    toy_stock: number;
    unit_price: number;
    line_total: number;
    quantity: number;
    imageUrl: string;
  }>;
  item_count: number;
  total_quantity: number;
  toy_id: string;
  toy_name: string;
  toy_description: string;
  toy_category: string;
  toy_price: number;
  toy_stock: number;
  quantity: number;
  total_price: number;
  status: string;
  payment_method: 'cod' | 'online';
  payment_status: 'Paid' | 'Unpaid';
  imageUrl: string;
  customer_name: string;
  recipient_name: string;
  recipient_phone: string;
  shipping_address: string;
  note: string;
  created_at: string;
}

interface CartItem {
  toyId: string;
  toyName: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

interface Account {
  id: string;
  type: 'customer' | 'employee';
  role: string;
  name: string;
  username?: string | null;
}

interface AccountRequest {
  id: string;
  type: 'customer' | 'employee';
  name: string;
  username: string;
  phone: string;
  email?: string | null;
  address?: string | null;
  employee_role?: string | null;
  created_at: string;
}

interface WarehouseReceipt {
  id: string;
  employee_name: string;
  toy_name: string;
  imageUrl: string;
  quantity: number;
  import_price: number;
  supplier_name: string;
  created_at: string;
}

// Fixed Mock Data for Charts
const revenueData = [
  { name: "Tháng 1", DoanhThu: 45000000 },
  { name: "Tháng 2", DoanhThu: 52000000 },
  { name: "Tháng 3", DoanhThu: 48000000 },
  { name: "Tháng 4", DoanhThu: 61000000 },
  { name: "Tháng 5", DoanhThu: 59000000 },
  { name: "Tháng 6", DoanhThu: 75000000 },
];

const categoryData = [
  { name: "Action Figures", value: 35 },
  { name: "Building Blocks", value: 25 },
  { name: "Plush Toys", value: 20 },
  { name: "Electronics", value: 15 },
  { name: "Others", value: 5 },
];
const COLORS = ["#0f172a", "#1e3a8a", "#475569", "#94a3b8", "#cbd5e1"];
const VIETNAM_LOCATION_KEYWORDS = [
  'viet nam', 'vietnam', 'ha noi', 'hanoi', 'ho chi minh', 'tp hcm', 'tphcm', 'sai gon', 'saigon',
  'da nang', 'danang', 'hai phong', 'haiphong', 'can tho', 'an giang', 'ba ria', 'bac giang',
  'bac kan', 'bac lieu', 'bac ninh', 'ben tre', 'binh duong', 'binh dinh', 'binh phuoc',
  'binh thuan', 'ca mau', 'cao bang', 'dak lak', 'dak nong', 'dien bien', 'dong nai', 'dong thap',
  'gia lai', 'ha giang', 'ha nam', 'ha tinh', 'hai duong', 'hau giang', 'hoa binh', 'hung yen',
  'khanh hoa', 'kien giang', 'kon tum', 'lai chau', 'lam dong', 'lang son', 'lao cai', 'long an',
  'nam dinh', 'nghe an', 'ninh binh', 'ninh thuan', 'phu tho', 'phu yen', 'quang binh', 'quang nam',
  'quang ngai', 'quang ninh', 'quang tri', 'soc trang', 'son la', 'tay ninh', 'thai binh',
  'thai nguyen', 'thanh hoa', 'thua thien hue', 'hue', 'tien giang', 'tra vinh', 'tuyen quang',
  'vinh long', 'vinh phuc', 'yen bai', 'phuong', 'quan ', 'huyen', 'xa ', 'thi tran', 'thi xa', 'thanh pho'
];
const MAIN_CATEGORY_OPTIONS = [
  "Tất cả danh mục",
  "Đồ chơi giáo dục",
  "Đồ chơi mô hình",
  "Đồ chơi lắp ráp",
  "Đồ chơi vận động",
  "Đồ chơi nhập vai",
  "Thú nhồi bông",
];
const MAIN_CATEGORY_FORM_OPTIONS = MAIN_CATEGORY_OPTIONS.filter((item) => item !== "Tất cả danh mục");
const AGE_GROUP_OPTIONS = ["Tất cả độ tuổi", "0–3 tuổi", "3–6 tuổi", "6–12 tuổi", "12+ tuổi"];
const AGE_GROUP_FORM_OPTIONS = AGE_GROUP_OPTIONS.filter((item) => item !== "Tất cả độ tuổi");
const CATEGORY_OPTIONS_BY_MAIN_CATEGORY: Record<string, string[]> = {
  "Đồ chơi giáo dục": [
    "Bảng chữ cái, bảng số",
    "Flashcard",
    "Đồ chơi Montessori",
    "Sách tương tác",
    "Bộ học khoa học cơ bản",
  ],
  "Đồ chơi mô hình": [
    "Robot mô hình",
    "Siêu anh hùng",
    "Mô hình ô tô, máy bay",
    "Nhân vật hoạt hình",
  ],
  "Đồ chơi lắp ráp": [
    "Lego",
    "Xếp hình gỗ",
    "Bộ lắp ráp kỹ thuật",
    "Lắp ráp robot",
  ],
  "Đồ chơi vận động": [
    "Xe đạp, xe scooter",
    "Bóng đá, bóng rổ",
    "Cầu trượt",
    "Đồ chơi ngoài trời",
  ],
  "Đồ chơi nhập vai": [
    "Bộ bác sĩ",
    "Bộ nấu ăn",
    "Bộ bán hàng",
    "Bộ nghề nghiệp",
  ],
  "Thú nhồi bông": [
    "Gấu bông",
    "Thú bông hoạt hình",
    "Gối ôm thú",
  ],
};
const PRICE_SORT_OPTIONS = [
  { value: "default", label: "Mặc định" },
  { value: "price-asc", label: "Giá thấp đến cao" },
];

const LANDING_CATEGORY_SPOTLIGHT = [
  {
    badge: "01",
    title: "STEM & khám phá",
    category: "Đồ chơi giáo dục",
    description: "Bộ đồ chơi giúp bé vừa tư duy, vừa thử nghiệm và phát triển sự tò mò mỗi ngày.",
    accent: "from-sky-500/20 via-cyan-400/12 to-transparent",
    border: "border-sky-200/80",
    chip: "bg-sky-100 text-sky-700",
  },
  {
    badge: "02",
    title: "Lắp ráp & mô hình",
    category: "Đồ chơi lắp ráp",
    description: "Những bộ lắp ráp nhiều tầng trải nghiệm, hợp với bé thích sáng tạo và xây dựng.",
    accent: "from-amber-400/20 via-orange-400/14 to-transparent",
    border: "border-amber-200/80",
    chip: "bg-amber-100 text-amber-700",
  },
  {
    badge: "03",
    title: "Vận động năng lượng",
    category: "Đồ chơi vận động",
    description: "Danh mục dành cho bé thích chạy nhảy, rèn luyện sự linh hoạt và phản xạ tự nhiên.",
    accent: "from-emerald-500/20 via-lime-400/12 to-transparent",
    border: "border-emerald-200/80",
    chip: "bg-emerald-100 text-emerald-700",
  },
  {
    badge: "04",
    title: "Nhập vai và kể chuyện",
    category: "Đồ chơi nhập vai",
    description: "Kích thích trí tưởng tượng, khả năng giao tiếp và những giờ chơi đầy cảm hứng tại nhà.",
    accent: "from-fuchsia-500/20 via-rose-400/12 to-transparent",
    border: "border-fuchsia-200/80",
    chip: "bg-fuchsia-100 text-fuchsia-700",
  },
  {
    badge: "05",
    title: "Mô hình sưu tầm",
    category: "Đồ chơi mô hình",
    description: "Dành cho khách thích những món có độ hoàn thiện cao, giàu chi tiết và phù hợp để trưng bày.",
    accent: "from-indigo-500/20 via-violet-400/14 to-transparent",
    border: "border-indigo-200/80",
    chip: "bg-indigo-100 text-indigo-700",
  },
  {
    badge: "06",
    title: "Góc plush êm ái",
    category: "Thú nhồi bông",
    description: "Nhóm sản phẩm dịu mắt, mềm mại và phù hợp để tạo cảm giác gần gũi cho nhóm khách nhỏ tuổi hơn.",
    accent: "from-pink-400/20 via-rose-300/14 to-transparent",
    border: "border-pink-200/80",
    chip: "bg-pink-100 text-pink-700",
  },
];

const LANDING_PROMISES = [
  {
    title: "Chọn nhanh theo độ tuổi",
    description: "Bộ lọc rõ ràng giúp phụ huynh tìm đúng món chơi phù hợp chỉ sau vài giây.",
  },
  {
    title: "Sản phẩm được sắp thành bộ sưu tập",
    description: "Trang chủ được chia theo nhu cầu mua sắm, không còn cảm giác danh mục quá dài và rối.",
  },
  {
    title: "Thông điệp bán hàng mạnh hơn",
    description: "Hero, category và section sản phẩm được xếp lại để tạo nhịp điệu rõ ràng hơn.",
  },
];

const STORE_PROFILE_FIELDS = [
  {
    label: "Tên cửa hàng",
    value: "Thế Giới Đồ Chơi (Toy Store)",
    spanClass: "",
    accentClass: "text-slate-950",
  },
  {
    label: "Số điện thoại",
    value: "0909 123 456",
    href: "tel:0909123456",
    spanClass: "",
    accentClass: "text-slate-950",
  },
  {
    label: "Địa chỉ",
    value: "123 Đường Điện Biên Phủ, Quận 1, TP. Hồ Chí Minh",
    spanClass: "md:col-span-2",
    accentClass: "text-slate-950",
  },
  {
    label: "Email",
    value: "lienhe@toystore.vn",
    href: "mailto:lienhe@toystore.vn",
    spanClass: "md:col-span-2",
    accentClass: "text-sky-700",
  },
] as const;

const STORE_CONTACT_ITEMS = [
  {
    icon: "📍",
    label: "Địa chỉ",
    value: "123 Đường Điện Biên Phủ, Quận 1, TP. Hồ Chí Minh",
  },
  {
    icon: "☎",
    label: "Hotline",
    value: "0909 123 456",
    href: "tel:0909123456",
  },
  {
    icon: "✉",
    label: "Email",
    value: "lienhe@toystore.vn",
    href: "mailto:lienhe@toystore.vn",
  },
  {
    icon: "🕘",
    label: "Thứ 2 - Thứ 7",
    value: "8:00 - 17:00",
  },
  {
    icon: "🕘",
    label: "Chủ nhật",
    value: "8:00 - 12:00",
  },
] as const;

const FOOTER_POLICY_ITEMS = [
  "Chính sách bảo mật",
  "Điều kiện giao dịch chung",
  "Chính sách giao hàng",
  "Chính sách thanh toán",
  "Chính sách đổi trả và bảo hành",
  "Hệ thống cửa hàng",
] as const;

const PAYMENT_METHOD_LABELS = {
  cod: "Thanh toán khi nhận hàng",
  online: "Thanh toán online",
} as const;

const PAYMENT_STATUS_LABELS = {
  Paid: "Đã thanh toán",
  Unpaid: "Chưa thanh toán",
} as const;

function getPaymentMethodLabel(method: string) {
  return PAYMENT_METHOD_LABELS[method as keyof typeof PAYMENT_METHOD_LABELS] || "Thanh toán khi nhận hàng";
}

function getPaymentStatusLabel(status: string) {
  return PAYMENT_STATUS_LABELS[status as keyof typeof PAYMENT_STATUS_LABELS] || "Chưa thanh toán";
}

function getOrderStatusLabel(status: string) {
  if (status === "Completed") return "Hoàn thành";
  if (status === "Cancelled") return "Đã hủy";
  if (status === "Pending") return "Chờ xử lý";
  return status;
}

function getOrderStatusClasses(status: string) {
  if (status === "Completed") {
    return "bg-green-100 text-green-700";
  }

  if (status === "Cancelled") {
    return "bg-red-100 text-red-700";
  }

  return "bg-yellow-100 text-yellow-700";
}

function getOrderMissingPaymentFields(
  order: Pick<Order, "recipient_name" | "recipient_phone" | "shipping_address" | "payment_method">
) {
  const missingFields: string[] = [];

  if (!order.recipient_name?.trim()) {
    missingFields.push("người nhận");
  }
  if (!order.recipient_phone?.trim()) {
    missingFields.push("số điện thoại");
  }
  if (!order.shipping_address?.trim()) {
    missingFields.push("địa chỉ giao hàng");
  }
  if (order.payment_method !== "cod" && order.payment_method !== "online") {
    missingFields.push("phương thức thanh toán");
  }

  return missingFields;
}


function formatVND(value: number | string | undefined | null): string {
  let num = Number(value) || 0;
  if (num > 0 && num < 1000) {
    num = Math.round(num * 10000);
  }
  return new Intl.NumberFormat('vi-VN').format(num) + ' đ';
}

function formatCurrencyTooltip(value: number | string | ReadonlyArray<string | number> | undefined) {
  const normalizedValue = Array.isArray(value) ? value[0] : value;
  let amount = typeof normalizedValue === 'number' ? normalizedValue : Number(normalizedValue ?? 0);
  if (amount > 0 && amount < 1000) {
    amount = Math.round(amount * 10000);
  }
  return [`${new Intl.NumberFormat('vi-VN').format(amount)} đ`, 'Doanh thu'] as [string, string];
}

function normalizeVietnameseText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isVietnamAddress(value: string) {
  const normalized = normalizeVietnameseText(value);
  return VIETNAM_LOCATION_KEYWORDS.some((keyword) => normalized.includes(keyword));
}

function getCategoryOptions(mainCategory: string) {
  return CATEGORY_OPTIONS_BY_MAIN_CATEGORY[mainCategory] || [];
}

function getDefaultCategory(mainCategory: string) {
  return getCategoryOptions(mainCategory)[0] || "";
}

function normalizeCategoryForMainCategory(mainCategory: string, category: string) {
  const availableOptions = getCategoryOptions(mainCategory);
  if (availableOptions.includes(category)) {
    return category;
  }
  return getDefaultCategory(mainCategory);
}

function filterAndSortToys(
  source: Toy[],
  selectedMainCategory: string,
  selectedAgeGroup: string,
  selectedPriceSort: string
) {
  const filtered = source.filter((toy) => {
    const matchesMainCategory =
      selectedMainCategory === "Tất cả danh mục" || toy.main_category === selectedMainCategory;
    const matchesAgeGroup = selectedAgeGroup === "Tất cả độ tuổi" || toy.age_group === selectedAgeGroup;
    return matchesMainCategory && matchesAgeGroup;
  });

  if (selectedPriceSort === "price-asc") {
    return [...filtered].sort((a, b) => Number(a.price) - Number(b.price));
  }

  return filtered;
}

export default function AdminDashboard() {
  const [view, setView] = useState<'landing' | 'login' | 'cart' | 'dashboard'>('landing');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginMode, setLoginMode] = useState<"login" | "register">("login");
  const [authForm, setAuthForm] = useState({
    id: "",
    username: "",
    password: "",
    role: "customer",
    name: "",
    phone: "",
    email: "",
    address: "",
    employee_role: "",
  });
  
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [profileForm, setProfileForm] = useState({ name: "", phone: "", email: "", address: "", position: "", salary: "" });
  const [checkoutForm, setCheckoutForm] = useState({
    recipient_name: "",
    recipient_phone: "",
    shipping_address: "",
    note: "",
    payment_method: "cod" as "cod" | "online",
  });
  const [checkoutError, setCheckoutError] = useState("");
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [orderForm, setOrderForm] = useState({
    recipient_name: "",
    recipient_phone: "",
    shipping_address: "",
    note: "",
    payment_status: "Unpaid" as "Paid" | "Unpaid",
  });
  const [selectedToy, setSelectedToy] = useState<Toy | null>(null);

  const [publicToys, setPublicToys] = useState<Toy[]>([]);
  const publicProductsScrollRef = useRef<HTMLDivElement | null>(null);
  const [canScrollPublicProductsLeft, setCanScrollPublicProductsLeft] = useState(false);
  const [canScrollPublicProductsRight, setCanScrollPublicProductsRight] = useState(false);
  const collectionScrollRef = useRef<HTMLDivElement | null>(null);
  const [canScrollCollectionsLeft, setCanScrollCollectionsLeft] = useState(false);
  const [canScrollCollectionsRight, setCanScrollCollectionsRight] = useState(false);
  const [selectedMainCategory, setSelectedMainCategory] = useState("Tất cả danh mục");
  const [selectedAgeGroup, setSelectedAgeGroup] = useState("Tất cả độ tuổi");
  const [selectedPriceSort, setSelectedPriceSort] = useState("default");

  useEffect(() => {
    fetch("/api/toys")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setPublicToys(data);
        else setPublicToys([]);
      })
      .catch(() => console.error("Lỗi tải public toys"));
  }, []);

  const [activeTab, setActiveTab] = useState("dashboard");
  
  // Data States
  const [toys, setToys] = useState<Toy[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountRequests, setAccountRequests] = useState<AccountRequest[]>([]);
  const [warehouseReceipts, setWarehouseReceipts] = useState<WarehouseReceipt[]>([]);
  const [loading, setLoading] = useState(true);
  const toyDisplayCodeMap = [...toys]
    .sort((a, b) => Number(a.id) - Number(b.id))
    .reduce<Record<string, number>>((acc, toy, index) => {
      acc[String(toy.id)] = index + 1;
      return acc;
    }, {});

  const getToyDisplayCode = (toyId: string | number) => toyDisplayCodeMap[String(toyId)] ?? Number(toyId);

  // Form States
  const [toyForm, setToyForm] = useState({
    name: "",
    category: getDefaultCategory("Đồ chơi giáo dục"),
    main_category: "Đồ chơi giáo dục",
    age_group: "3–6 tuổi",
    description: "",
    price: "",
    stock: "",
    imageUrl: "",
  });
  const [customerForm, setCustomerForm] = useState({ name: "", phone: "", email: "", address: "" });
  const [employeeForm, setEmployeeForm] = useState({ name: "", role: "", phone: "", salary: "" });
  const [warehouseForm, setWarehouseForm] = useState({
    isNewToy: false,
    toyId: "",
    toyName: "",
    category: "",
    price: "",
    quantity: "",
    importPrice: "",
    supplier: "",
    imgUrl: ""
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const emptyResponse = new Response('[]', { headers: { 'Content-Type': 'application/json' } });
  const filteredPublicToys = filterAndSortToys(publicToys, selectedMainCategory, selectedAgeGroup, selectedPriceSort);
  const filteredToys = filterAndSortToys(toys, selectedMainCategory, selectedAgeGroup, selectedPriceSort);
  const publicToyPrices = publicToys
    .map((toy) => Number(toy.price))
    .filter((price) => Number.isFinite(price));
  const landingReadyToShipCount = publicToys.filter((toy) => Number(toy.stock) > 0).length;
  const landingMainCategoryCount =
    new Set(publicToys.map((toy) => toy.main_category).filter(Boolean)).size || MAIN_CATEGORY_FORM_OPTIONS.length;
  const landingStartingPrice = publicToyPrices.length > 0 ? Math.min(...publicToyPrices) : null;
  const landingHeroToys = publicToys.slice(0, 3);
  const landingPrimaryToy = landingHeroToys[0] ?? null;
  const landingSecondaryToys = landingHeroToys.slice(1, 3);
  const landingMetrics = [
    {
      value: publicToys.length > 0 ? `${publicToys.length}+` : "Đang cập nhật",
      label: "Mẫu đang mở bán",
      description: "Tổng hợp các món được chọn cho mua sắm nhanh trên trang chủ.",
      surface: "from-white via-sky-50 to-cyan-50",
    },
    {
      value: `${landingMainCategoryCount}`,
      label: "Danh mục chính",
      description: "Phân lớp rõ cho mua giáo dục, vận động, lắp ráp và nhập vai.",
      surface: "from-white via-amber-50 to-orange-50",
    },
    {
      value: landingStartingPrice !== null ? formatVND(landingStartingPrice) : "Sẵn sàng giao",
      label: "Giá mở đầu",
      description: "Dễ bắt đầu bộ sưu tập mới mà vẫn giữ được nhịp độ mua sắm hợp lý.",
      surface: "from-white via-emerald-50 to-lime-50",
    },
  ];
  const landingCollectionSummary = LANDING_CATEGORY_SPOTLIGHT.map((item) => ({
    ...item,
    total: publicToys.filter((toy) => toy.main_category === item.category).length,
  }));
  const toyCatalogMap = new Map<string, Toy>();
  for (const toy of publicToys) toyCatalogMap.set(String(toy.id), toy);
  for (const toy of toys) toyCatalogMap.set(String(toy.id), toy);

  const getToyById = (toyId: string) => toyCatalogMap.get(String(toyId));

  const getStockMessageForItem = (toyId: string, quantity: number, fallbackName?: string) => {
    const latestToy = getToyById(toyId);
    const displayName = latestToy?.name || fallbackName || "Sản phẩm";

    if (!latestToy) {
      return `${displayName} hiện không còn trong danh sách bán.`;
    }
    if (Number(latestToy.stock) <= 0) {
      return `${displayName} hiện đã hết hàng.`;
    }
    if (quantity > Number(latestToy.stock)) {
      return `${displayName} chỉ còn ${latestToy.stock} sản phẩm trong kho.`;
    }

    return "";
  };

  const getStockMessageForOrder = (items: Array<{ toyId: string; quantity: number; toyName?: string }>) => {
    for (const item of items) {
      const message = getStockMessageForItem(item.toyId, item.quantity, item.toyName);
      if (message) return message;
    }

    return "";
  };

  const cartStockIssues = cartItems
    .map((item) => getStockMessageForItem(item.toyId, item.quantity, item.toyName))
    .filter(Boolean);
  const checkoutNotice = checkoutError || cartStockIssues[0] || "";
  const cartTotal = Number(cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2));
  const onlinePaymentReference = `TOYSTORE-${authForm.id || 'GUEST'}-${cartItems.length || 1}-${Math.round(cartTotal * 100)}`;
  const updatePublicProductsScrollState = () => {
    const container = publicProductsScrollRef.current;

    if (!container) {
      setCanScrollPublicProductsLeft(false);
      setCanScrollPublicProductsRight(false);
      return;
    }

    const maxScrollLeft = Math.max(container.scrollWidth - container.clientWidth, 0);
    const currentScrollLeft = Math.max(container.scrollLeft, 0);
    setCanScrollPublicProductsLeft(maxScrollLeft > 1 && currentScrollLeft > 1);
    setCanScrollPublicProductsRight(maxScrollLeft > 1 && currentScrollLeft < maxScrollLeft - 1);
  };

  const scrollPublicProducts = (direction: 'left' | 'right') => {
    const container = publicProductsScrollRef.current;

    if (!container) return;

    const scrollAmount = Math.max(container.clientWidth * 0.82, 280);
    const maxScrollLeft = Math.max(container.scrollWidth - container.clientWidth, 0);
    const nextScrollLeft =
      direction === 'right'
        ? Math.min(container.scrollLeft + scrollAmount, maxScrollLeft)
        : Math.max(container.scrollLeft - scrollAmount, 0);

    container.scrollTo({
      left: nextScrollLeft,
      behavior: 'smooth',
    });

    window.setTimeout(updatePublicProductsScrollState, 80);
    window.setTimeout(updatePublicProductsScrollState, 280);
    window.setTimeout(updatePublicProductsScrollState, 520);
  };

  const updateCollectionScrollState = () => {
    const container = collectionScrollRef.current;

    if (!container) {
      setCanScrollCollectionsLeft(false);
      setCanScrollCollectionsRight(false);
      return;
    }

    const maxScrollLeft = Math.max(container.scrollWidth - container.clientWidth, 0);
    const currentScrollLeft = Math.max(container.scrollLeft, 0);
    setCanScrollCollectionsLeft(maxScrollLeft > 1 && currentScrollLeft > 1);
    setCanScrollCollectionsRight(maxScrollLeft > 1 && currentScrollLeft < maxScrollLeft - 1);
  };

  const scrollCollections = (direction: 'left' | 'right') => {
    const container = collectionScrollRef.current;

    if (!container) return;

    const scrollAmount = Math.max(container.clientWidth * 0.72, 260);
    const maxScrollLeft = Math.max(container.scrollWidth - container.clientWidth, 0);
    const nextScrollLeft =
      direction === 'right'
        ? Math.min(container.scrollLeft + scrollAmount, maxScrollLeft)
        : Math.max(container.scrollLeft - scrollAmount, 0);

    container.scrollTo({
      left: nextScrollLeft,
      behavior: 'smooth',
    });

    window.setTimeout(updateCollectionScrollState, 80);
    window.setTimeout(updateCollectionScrollState, 280);
    window.setTimeout(updateCollectionScrollState, 520);
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  useEffect(() => {
    const container = publicProductsScrollRef.current;

    if (!container) {
      updatePublicProductsScrollState();
      return;
    }
    const syncScrollState = () => updatePublicProductsScrollState();

    container.scrollTo({ left: 0, behavior: 'auto' });
    syncScrollState();
    container.addEventListener('scroll', syncScrollState, { passive: true });
    window.addEventListener('resize', syncScrollState);

    return () => {
      container.removeEventListener('scroll', syncScrollState);
      window.removeEventListener('resize', syncScrollState);
    };
  }, [selectedMainCategory, selectedAgeGroup, selectedPriceSort, publicToys.length]);

  useEffect(() => {
    if (authForm.role !== "customer" || !authForm.id) return;
    const currentCustomer = customers.find((customer) => customer.id === authForm.id);
    if (!currentCustomer) return;

    setCheckoutForm((prev) => ({
      ...prev,
      recipient_name: prev.recipient_name || currentCustomer.name || "",
      recipient_phone: prev.recipient_phone || currentCustomer.phone || "",
      shipping_address: prev.shipping_address || currentCustomer.address || "",
      note: prev.note || "",
    }));
  }, [customers, authForm.id, authForm.role]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const qs = authForm.role === 'customer' && authForm.id ? `?customer_id=${authForm.id}` : '';
      const [resToys, resCus, resEmp, resOrders, resAcc, resRequests, resWarehouse] = await Promise.all([
        fetch("/api/toys"),
        fetch("/api/customers"),
        fetch("/api/employees"),
        fetch("/api/orders" + qs),
        authForm.role === 'admin' ? fetch("/api/accounts") : Promise.resolve(emptyResponse.clone()),
        authForm.role === 'admin' ? fetch("/api/account-requests") : Promise.resolve(emptyResponse.clone()),
        (authForm.role === 'admin' || authForm.role === 'employee') ? fetch("/api/warehouse") : Promise.resolve(emptyResponse.clone())
      ]);
      const toysData = await resToys.json();
      const customersData = await resCus.json();
      const employeesData = await resEmp.json();
      const ordersData = await resOrders.json();
      const accountsData = authForm.role === 'admin' ? await resAcc.json() : [];
      const requestData = authForm.role === 'admin' ? await resRequests.json() : [];
      const warehouseData = authForm.role === 'admin' || authForm.role === 'employee' ? await resWarehouse.json() : [];
      setToys(Array.isArray(toysData) ? toysData : []);
      setCustomers(Array.isArray(customersData) ? customersData : []);
      setEmployees(Array.isArray(employeesData) ? employeesData : []);
      setOrders(Array.isArray(ordersData) ? ordersData : []);
      if (authForm.role === 'admin') setAccounts(Array.isArray(accountsData) ? accountsData : []);
      if (authForm.role === 'admin') setAccountRequests(Array.isArray(requestData) ? requestData : []);
      if (authForm.role === 'admin' || authForm.role === 'employee') setWarehouseReceipts(Array.isArray(warehouseData) ? warehouseData : []);
    } catch (error) {
      console.error("Lỗi tải dữ liệu", error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const updateCartItemQuantity = (toyId: string, nextQuantity: number) => {
    const safeQuantity = Math.max(1, Math.floor(nextQuantity || 1));
    const latestToy = getToyById(toyId);

    if (latestToy && Number(latestToy.stock) <= 0) {
      setCheckoutError(`Sản phẩm ${latestToy.name} hiện đã hết hàng.`);
      return;
    }

    if (latestToy && safeQuantity > Number(latestToy.stock)) {
      setCheckoutError(`Sản phẩm ${latestToy.name} chỉ còn ${latestToy.stock} sản phẩm trong kho.`);
      setCartItems((prev) =>
        prev.map((item) =>
          item.toyId === toyId ? { ...item, quantity: Math.max(1, Number(latestToy.stock)) } : item
        )
      );
      return;
    }

    setCheckoutError("");
    setCartItems((prev) =>
      prev.map((item) => (item.toyId === toyId ? { ...item, quantity: safeQuantity } : item))
    );
  };

  const openCartPage = () => {
    setIsCartOpen(false);
    setIsProfileOpen(false);
    setView("cart");
  };

  const returnToLanding = () => {
    setIsCartOpen(false);
    setView("landing");
  };

  const addToyToCart = (toy: Toy, options?: { openCart?: boolean }) => {
    const latestToy = getToyById(toy.id) ?? toy;
    const availableStock = Number(latestToy.stock);

    if (availableStock <= 0) {
      setCheckoutError(`Sản phẩm ${latestToy.name} hiện đã hết hàng.`);
      return false;
    }

    let stockError = "";
    let didUpdate = false;

    setCartItems((prev) => {
      const existing = prev.find((item) => item.toyId === latestToy.id);
      const nextQuantity = (existing?.quantity ?? 0) + 1;

      if (nextQuantity > availableStock) {
        stockError = `Sản phẩm ${latestToy.name} chỉ còn ${latestToy.stock} sản phẩm trong kho.`;
        return prev;
      }

      didUpdate = true;

      if (existing) {
        return prev.map((item) =>
          item.toyId === latestToy.id ? { ...item, quantity: nextQuantity } : item
        );
      }

      return [
        ...prev,
        {
          toyId: latestToy.id,
          toyName: latestToy.name,
          price: Number(latestToy.price),
          quantity: 1,
          imageUrl: latestToy.imageUrl,
        },
      ];
    });

    if (stockError) {
      setCheckoutError(stockError);
      return false;
    }

    if (didUpdate) {
      setCheckoutError("");
      if (options?.openCart) {
        openCartPage();
      }
    }

    return didUpdate;
  };

  const submitOrders = async (items: Array<{ toyId: string; quantity: number; price: number }>) => {
    if (!checkoutForm.recipient_name || !checkoutForm.recipient_phone || !checkoutForm.shipping_address) {
      openCartPage();
      setCheckoutError("Vui lòng nhập đầy đủ thông tin nhận hàng.");
      return false;
    }
    if (!isVietnamAddress(checkoutForm.shipping_address)) {
      openCartPage();
      setCheckoutError("Địa chỉ giao hàng phải thuộc phạm vi Việt Nam. Ví dụ: Quận 1, TP.HCM, Việt Nam.");
      return false;
    }

    const stockMessage = getStockMessageForOrder(
      items.map((item) => ({
        toyId: item.toyId,
        quantity: item.quantity,
        toyName: getToyById(item.toyId)?.name,
      }))
    );
    if (stockMessage) {
      openCartPage();
      setCheckoutError(stockMessage);
      return false;
    }
    setCheckoutError("");

    const totalPrice = Number(items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2));

    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer_id: authForm.id,
        items: items.map((item) => ({
          toy_id: Number(item.toyId),
          quantity: item.quantity,
        })),
        total_price: totalPrice,
        recipient_name: checkoutForm.recipient_name,
        recipient_phone: checkoutForm.recipient_phone,
        shipping_address: checkoutForm.shipping_address,
        note: checkoutForm.note,
        payment_method: checkoutForm.payment_method,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: "Đặt hàng thất bại" }));
      openCartPage();
      setCheckoutError(error.error || error.message || "Đặt hàng thất bại");
      return false;
    }

    setCheckoutError("");
    return true;
  };

  const handleCheckoutSubmit = async () => {
    try {
      const ok = await submitOrders(
        cartItems.map((item) => ({
          toyId: item.toyId,
          quantity: item.quantity,
          price: item.price,
        }))
      );
      if (!ok) return;

      alert(checkoutForm.payment_method === "online" ? "Thanh toán online thành công!" : "Đặt hàng thành công!");
      setCartItems([]);
      returnToLanding();
      setCheckoutError("");
      fetchAllData();
    } catch {
      setCheckoutError("Lỗi đặt hàng!");
    }
  };

  const startEditOrder = (order: Order) => {
    setEditingOrderId(order.id);
    setOrderForm({
      recipient_name: order.recipient_name || "",
      recipient_phone: order.recipient_phone || "",
      shipping_address: order.shipping_address || "",
      note: order.note || "",
      payment_status: order.payment_status || "Unpaid",
    });
  };

  const cancelEditOrder = () => {
    setEditingOrderId(null);
    setOrderForm({ recipient_name: "", recipient_phone: "", shipping_address: "", note: "", payment_status: "Unpaid" });
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loginMode === "login") {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: authForm.username, password: authForm.password })
        });
        if (res.ok) {
          const data = await res.json();
          setAuthForm({ ...authForm, id: data.id, role: data.role, username: data.name });
          setIsAuthenticated(true);
          setView(data.role === 'customer' ? 'landing' : 'dashboard');
        } else {
          const err = await res.json();
          alert(err.message || 'Sai tên đăng nhập hoặc mật khẩu');
        }
      } catch (error) {
        console.error("Login Error", error);
        alert('Đã xảy ra lỗi khi đăng nhập');
      }
    } else {
      try {
        const res = await fetch('/api/account-requests', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: authForm.role,
            name: authForm.name,
            username: authForm.username,
            password: authForm.password,
            phone: authForm.phone,
            email: authForm.email,
            address: authForm.address,
            employee_role: authForm.employee_role,
          })
        });
        const data = await res.json();
        if (!res.ok) {
          alert(data.error || data.message || 'Gửi yêu cầu đăng ký thất bại');
          return;
        }

        alert(data.message || 'Đăng ký thành công, vui lòng chờ admin duyệt.');
        setLoginMode("login");
        setAuthForm({
          id: "",
          username: "",
          password: "",
          role: "customer",
          name: "",
          phone: "",
          email: "",
          address: "",
          employee_role: "",
        });
      } catch (error) {
        console.error("Register Error", error);
        alert('Đã xảy ra lỗi khi gửi yêu cầu đăng ký');
      }
    }
  };

  const openEditProfile = async () => {
    setIsProfileOpen(false);
    if (authForm.role === 'admin') {
       alert('Tài khoản Admin (thử nghiệm) mặc định không hỗ trợ sửa thông tin qua UI.');
       return;
    }
    try {
      const res = await fetch(`/api/${authForm.role}s/${authForm.id}`);
      if (res.ok) {
         const data = await res.json();
         setProfileForm({ 
            name: data.name || '', 
            phone: data.phone || '', 
            email: data.email || '', 
            address: data.address || '', 
            position: data.role || data.position || '', 
            salary: data.salary || '' 
         });
         setIsEditProfileModalOpen(true);
      } else {
         alert('Không lấy được thông tin hồ sơ.');
      }
    } catch(err) { console.error(err); }
  };

  const submitEditProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = authForm.role === 'customer' 
        ? { name: profileForm.name, phone: profileForm.phone, email: profileForm.email, address: profileForm.address }
        : { name: profileForm.name, role: profileForm.position, phone: profileForm.phone, salary: Number(profileForm.salary) };
        
      const res = await fetch(`/api/${authForm.role}s/${authForm.id}`, {
         method: 'PUT',
         headers: {'Content-Type': 'application/json'},
         body: JSON.stringify(payload)
      });
      if (res.ok) {
         alert('Cập nhật thông tin thành công!');
         const updated = await res.json();
         setAuthForm({...authForm, username: updated.name || profileForm.name});
         if (authForm.role === 'customer') {
           setCheckoutForm((prev) => ({
             ...prev,
             recipient_name: updated.name || profileForm.name,
             recipient_phone: updated.phone || profileForm.phone,
             shipping_address: updated.address || profileForm.address,
           }));
         }
         setIsEditProfileModalOpen(false);
      } else {
         const err = await res.json();
         alert(err.message || 'Lỗi cập nhật');
      }
    } catch(err) { console.error(err); }
  };

  const submitChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert("Mật khẩu mới không khớp!");
      return;
    }
    try {
      const res = await fetch('/api/auth/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: authForm.id,
          role: authForm.role,
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        })
      });
      if (res.ok) {
        alert("Đổi mật khẩu thành công!");
        setIsPasswordModalOpen(false);
        setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        const err = await res.json();
        alert(err.message || "Lỗi cập nhật mật khẩu");
      }
    } catch (err) {
      console.error(err);
      alert("Đã xảy ra lỗi");
    }
  };

  const openPasswordModal = () => {
    setIsProfileOpen(false);
    setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setIsPasswordModalOpen(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setView('landing');
    setIsProfileOpen(false);
    setIsEditProfileModalOpen(false);
    setIsPasswordModalOpen(false);
    setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
  };

  const passwordModal = isPasswordModalOpen ? (
    <div className="fixed inset-0 z-[120] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsPasswordModalOpen(false)}></div>
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md relative z-10 animate-fade-in-up">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <span className="text-[#8b1a1a]">🔒</span> Đổi mật khẩu
        </h2>
        <form onSubmit={submitChangePassword} className="space-y-4">
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu hiện tại</label>
             <input required type="password" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
          </div>
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu mới</label>
             <input required type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
          </div>
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Xác nhận mật khẩu mới</label>
             <input required type="password" value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
          </div>
          <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-100">
             <button type="button" onClick={() => setIsPasswordModalOpen(false)} className="px-5 py-2.5 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors">Hủy</button>
             <button type="submit" className="px-6 py-2.5 bg-[#8b1a1a] text-white rounded-xl font-bold hover:bg-red-800 transition-colors shadow-md shadow-red-500/30">Cập Nhật</button>
          </div>
        </form>
      </div>
    </div>
  ) : null;

  if (view === 'landing') {
    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_14%_4%,_rgba(219,31,54,0.24),_transparent_20%),radial-gradient(circle_at_86%_5%,_rgba(245,181,31,0.28),_transparent_18%),radial-gradient(circle_at_72%_17%,_rgba(14,165,233,0.22),_transparent_16%),radial-gradient(circle_at_28%_24%,_rgba(244,63,94,0.12),_transparent_22%),linear-gradient(180deg,#fff4ec_0%,#fff0f4_36%,#fff5fb_70%,#fff7f1_100%)] flex flex-col">
        <header className="sticky top-0 z-50 border-b border-rose-200/80 bg-white/80 shadow-[0_22px_70px_-42px_rgba(185,22,47,0.34)] backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <h1 className="font-display flex items-center gap-3 text-3xl font-black tracking-tight text-slate-950">
              <span className="flex items-center gap-1.5 rounded-2xl bg-[linear-gradient(135deg,#db1f36_0%,#f04f63_60%,#f5b51f_100%)] px-3 py-2 text-[10px] uppercase tracking-[0.22em] text-white shadow-[0_16px_40px_-24px_rgba(219,31,54,0.48)]">
                <span className="h-2.5 w-2.5 rounded-full bg-white/90"></span>
                <span className="h-2.5 w-2.5 rounded-full bg-amber-100"></span>
                <span className="h-2.5 w-2.5 rounded-full bg-sky-100"></span>
              </span>
              Toy Store
            </h1>
            <nav className="hidden md:flex items-center gap-2 rounded-full border border-rose-200/80 bg-white/88 px-2 py-2 text-sm font-semibold text-slate-600 shadow-[0_20px_55px_-34px_rgba(185,22,47,0.26)]">
              <a href="#hero" className="rounded-full px-4 py-2 transition hover:bg-rose-50 hover:text-rose-700">Trang Chủ</a>
              <a href="#collections" className="rounded-full px-4 py-2 transition hover:bg-rose-50 hover:text-rose-700">Danh Mục</a>
              <a href="#products" className="rounded-full px-4 py-2 transition hover:bg-rose-50 hover:text-rose-700">Sản Phẩm</a>
              <a href="#contact" className="rounded-full px-4 py-2 transition hover:bg-rose-50 hover:text-rose-700">Liên Hệ</a>
            </nav>
            <div className="flex items-center gap-3">
              {!isAuthenticated ? (
                <button 
                  onClick={() => setView('login')} 
                  className="rounded-full bg-[linear-gradient(90deg,#db1f36_0%,#f04f63_52%,#f5b51f_100%)] px-6 py-3 text-sm font-semibold text-white shadow-[0_20px_50px_-24px_rgba(219,31,54,0.42)] transition hover:-translate-y-0.5"
                >
                  Đăng Nhập
                </button>
              ) : (
                <div className="flex items-center gap-3">
                  {authForm.role === 'customer' && (
                    <button onClick={openCartPage} className="relative inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-[0_18px_42px_-30px_rgba(185,22,47,0.18)] transition hover:border-rose-200 hover:text-rose-700">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      <span className="hidden sm:inline">Giỏ Hàng</span>
                      {cartItems.length > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[11px] font-bold text-white">{cartItems.length}</span>}
                    </button>
                  )}
                  {authForm.role !== 'customer' && (
                    <button onClick={() => setView('dashboard')} className="rounded-full border border-amber-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:text-rose-700">
                      Vào Trang Quản Trị
                    </button>
                  )}
                  <div className="flex items-center gap-4 relative">
                    <div className="relative">
                      <button 
                        onClick={() => setIsProfileOpen(!isProfileOpen)}
                        className="flex items-center gap-3 rounded-full border border-amber-200 bg-white pl-2 pr-4 py-2 shadow-[0_18px_42px_-30px_rgba(185,22,47,0.18)] transition hover:border-rose-200"
                      >
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[linear-gradient(145deg,#db1f36,#f5b51f)] text-sm font-bold text-white">
                          {authForm.username.charAt(0).toUpperCase()}
                        </div>
                        <div className="hidden text-left sm:block">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">Tài Khoản</p>
                          <p className="text-sm font-semibold text-slate-700">{authForm.username === 'admin' ? 'Admin' : authForm.username}</p>
                        </div>
                      </button>

                      {isProfileOpen && (
                        <div className="absolute right-0 mt-3 w-56 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_26px_70px_-34px_rgba(15,23,42,0.45)] z-[110]">
                          <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-4">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">Xin Chào</p>
                            <p className="mt-1 text-sm font-bold text-slate-900">{authForm.username === 'admin' ? 'Admin' : authForm.username}</p>
                          </div>
                          <ul className="py-2 relative z-10 flex flex-col">
                            {authForm.role === 'customer' && (
                              <li>
                                <button onClick={openEditProfile} className="flex w-full items-center justify-between px-5 py-3 text-left text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-950">
                                  <span>Sửa thông tin</span>
                                  <span className="text-slate-300">›</span>
                                </button>
                              </li>
                            )}
                            <li>
                              <button onClick={openPasswordModal} className="flex w-full items-center justify-between px-5 py-3 text-left text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-950">
                                <span>Đổi mật khẩu</span>
                                <span className="text-slate-300">›</span>
                              </button>
                            </li>
                            <li>
                              <button onClick={handleLogout} className="flex w-full items-center justify-between px-5 py-3 text-left text-sm font-semibold text-rose-600 transition hover:bg-rose-50">
                                <span>Đăng xuất</span>
                                <span className="text-rose-300">›</span>
                              </button>
                            </li>
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {isCartOpen && (
          <div className="fixed inset-0 z-[100] flex justify-end">
            <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-md" onClick={() => setIsCartOpen(false)}></div>
            <div className="animate-rise-in relative z-[101] flex h-full w-full max-w-[430px] flex-col overflow-hidden border-l border-white/30 bg-[linear-gradient(180deg,#ffffff_0%,#f8fbff_42%,#eef4ff_100%)] shadow-[0_30px_90px_-35px_rgba(15,23,42,0.65)]">
               <div className="border-b border-slate-200/80 bg-white/90 px-5 py-5 backdrop-blur">
                 <div className="flex items-start justify-between gap-4">
                   <div>
                     <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-sky-700">Discovery cart</p>
                     <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950">Giỏ Hàng</h2>
                     <p className="mt-2 text-sm text-slate-500">{cartItems.length} sản phẩm đang chờ hoàn tất đơn.</p>
                   </div>
                   <button onClick={() => setIsCartOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-xl text-slate-500 shadow-sm transition hover:border-rose-300 hover:text-rose-500">&times;</button>
                 </div>
                 {cartItems.length > 0 && (
                   <div className="mt-4 flex items-center justify-between rounded-[24px] bg-slate-950 px-4 py-3 text-white shadow-[0_18px_42px_-30px_rgba(15,23,42,0.8)]">
                     <div>
                       <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-300">Tổng tạm tính</p>
                       <p className="mt-1 text-xl font-black">{formatVND(cartTotal)}</p>
                     </div>
                     <button
                       onClick={openCartPage}
                       className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition hover:bg-sky-50 hover:text-sky-700"
                     >
                       Trang checkout
                     </button>
                   </div>
                 )}
               </div>
               <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
                 {cartItems.length === 0 ? <p className="mt-10 text-center text-gray-500">Giỏ hàng rỗng</p> : cartItems.map((item, idx) => (
                   <div key={idx} className="group relative flex gap-4 rounded-[28px] border border-slate-200 bg-white p-4 shadow-[0_18px_45px_-34px_rgba(15,23,42,0.22)] transition hover:-translate-y-0.5">
                     {item.imageUrl && <img src={item.imageUrl} alt={item.toyName} className="h-20 w-20 object-cover rounded-2xl" />}
                     <div className="flex-1 pr-8">
                        <h4 className="font-bold text-sm line-clamp-2 text-slate-900">{item.toyName}</h4>
                        <p className="mt-1 text-sm font-semibold text-sky-700">{formatVND(item.price)} x {item.quantity}</p>
                        {getStockMessageForItem(item.toyId, item.quantity, item.toyName) ? (
                          <p className="mt-2 text-xs font-semibold text-red-600">
                            {getStockMessageForItem(item.toyId, item.quantity, item.toyName)}
                          </p>
                        ) : null}
                        <div className="mt-3 inline-flex items-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                         <button
                           onClick={() => updateCartItemQuantity(item.toyId, item.quantity - 1)}
                           className="px-3 py-1.5 text-lg text-gray-600 hover:bg-white"
                         >
                           -
                         </button>
                         <input
                           type="number"
                           min={1}
                           value={item.quantity}
                           onChange={(e) => updateCartItemQuantity(item.toyId, Number(e.target.value))}
                           className="w-14 border-x border-slate-200 bg-white py-1.5 text-center text-sm outline-none"
                         />
                         <button
                           onClick={() => updateCartItemQuantity(item.toyId, item.quantity + 1)}
                           className="px-3 py-1.5 text-lg text-gray-600 hover:bg-white"
                         >
                           +
                         </button>
                       </div>
                     </div>
                      <button
                        onClick={() => {
                          setCheckoutError("");
                          setCartItems(prev => prev.filter(p => p.toyId !== item.toyId));
                        }}
                        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-rose-50 hover:text-red-500"
                        title="Xóa sản phẩm"
                     >
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                         <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                       </svg>
                     </button>
                   </div>
                 ))}
               </div>
                {cartItems.length > 0 && (
                  <div className="border-t border-slate-200/80 bg-white/85 p-4 backdrop-blur">
                     <div className="mb-4 space-y-3 rounded-[28px] border border-slate-200 bg-white p-4 shadow-[0_18px_45px_-34px_rgba(15,23,42,0.18)]">
                       <input
                         type="text"
                         placeholder="Người nhận hàng"
                         value={checkoutForm.recipient_name}
                         onChange={(e) => setCheckoutForm({ ...checkoutForm, recipient_name: e.target.value })}
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100"
                       />
                       <input
                         type="text"
                         placeholder="Số điện thoại"
                         value={checkoutForm.recipient_phone}
                         onChange={(e) => setCheckoutForm({ ...checkoutForm, recipient_phone: e.target.value })}
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100"
                       />
                       <textarea
                         placeholder="Địa chỉ giao hàng"
                         value={checkoutForm.shipping_address}
                         onChange={(e) => setCheckoutForm({ ...checkoutForm, shipping_address: e.target.value })}
                          className="min-h-20 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100"
                       />
                        <textarea
                          placeholder="Ghi chú đơn hàng"
                          value={checkoutForm.note}
                          onChange={(e) => setCheckoutForm({ ...checkoutForm, note: e.target.value })}
                          className="min-h-20 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100"
                        />
                        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                          <div className="mb-4 flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-slate-800">Phương thức thanh toán</p>
                              <p className="mt-1 text-xs leading-5 text-slate-500">
                                Chọn cách thanh toán phù hợp rồi hoàn tất đơn hàng ngay trong giỏ.
                              </p>
                            </div>
                            <span
                              className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${
                                checkoutForm.payment_method === "online"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-blue-50 text-blue-700"
                              }`}
                            >
                              {checkoutForm.payment_method === "online" ? "Online" : "COD"}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <button
                              type="button"
                              onClick={() => setCheckoutForm({ ...checkoutForm, payment_method: "cod" })}
                              className={`rounded-2xl border px-3 py-3 text-left transition ${
                                checkoutForm.payment_method === "cod"
                                  ? "border-blue-600 bg-blue-50 text-blue-700 shadow-[0_16px_32px_-24px_rgba(37,99,235,0.95)]"
                                  : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50/40"
                              }`}
                            >
                              <span
                                className={`mb-3 flex h-10 w-10 items-center justify-center rounded-2xl ${
                                  checkoutForm.payment_method === "cod"
                                    ? "bg-blue-600 text-white"
                                    : "bg-slate-100 text-slate-500"
                                }`}
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5h18m-15 4h.01M7 16h3m-7-8.5v9A2.5 2.5 0 005.5 19h13a2.5 2.5 0 002.5-2.5v-9A2.5 2.5 0 0018.5 5h-13A2.5 2.5 0 003 7.5z" />
                                </svg>
                              </span>
                              <span className="block text-sm font-bold">Thanh toán khi nhận hàng</span>
                              <span className="mt-1 block text-xs leading-5 text-inherit/80">
                                Nhận hàng trước, thanh toán sau khi shipper giao tới nơi.
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setCheckoutForm({ ...checkoutForm, payment_method: "online" })}
                              className={`rounded-2xl border px-3 py-3 text-left transition ${
                                checkoutForm.payment_method === "online"
                                  ? "border-emerald-600 bg-emerald-50 text-emerald-700 shadow-[0_16px_32px_-24px_rgba(16,185,129,0.95)]"
                                  : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50/40"
                              }`}
                            >
                              <span
                                className={`mb-3 flex h-10 w-10 items-center justify-center rounded-2xl ${
                                  checkoutForm.payment_method === "online"
                                    ? "bg-emerald-600 text-white"
                                    : "bg-slate-100 text-slate-500"
                                }`}
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18m7-9H5m2.5-5.5L16.5 12l-9 5.5" />
                                </svg>
                              </span>
                              <span className="block text-sm font-bold">Thanh toán online</span>
                              <span className="mt-1 block text-xs leading-5 text-inherit/80">
                                Chuyển khoản trước và xác nhận ngay để hệ thống ghi nhận đơn.
                              </span>
                            </button>
                          </div>
                          {checkoutForm.payment_method === "online" && (
                            <div className="mt-4 overflow-hidden rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50 shadow-[0_24px_45px_-32px_rgba(16,185,129,0.85)]">
                              <div className="bg-emerald-900 px-4 py-4 text-white">
                                <div className="flex items-start justify-between gap-3">
                                  <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-emerald-200">
                                      Thanh toán online
                                    </p>
                                    <p className="mt-1 text-lg font-bold leading-snug">
                                      Chuyển khoản và xác nhận đơn hàng ngay
                                    </p>
                                  </div>
                                  <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-emerald-50">
                                    Bảo mật
                                  </span>
                                </div>
                                <div className="mt-4 grid grid-cols-2 gap-3">
                                  <div className="rounded-2xl bg-white/10 px-3 py-3">
                                    <p className="text-[11px] uppercase tracking-wide text-emerald-100">Số tiền</p>
                                    <p className="mt-1 text-lg font-bold">{formatVND(cartTotal)}</p>
                                  </div>
                                  <div className="rounded-2xl bg-white/10 px-3 py-3">
                                    <p className="text-[11px] uppercase tracking-wide text-emerald-100">Mã giao dịch</p>
                                    <p className="mt-1 break-all text-sm font-semibold leading-5">
                                      {onlinePaymentReference}
                                    </p>
                                  </div>
                                </div>
                              </div>
                              <div className="space-y-3 p-4">
                                <div className="rounded-2xl border border-white bg-white/90 p-3 shadow-sm">
                                  <div className="flex items-start gap-3">
                                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
                                      1
                                    </span>
                                    <div className="min-w-0">
                                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                        Tài khoản nhận tiền
                                      </p>
                                      <p className="mt-1 text-base font-bold text-slate-900">Vietcombank</p>
                                      <p className="text-sm text-slate-600">TOY STORE ONLINE</p>
                                      <p className="mt-1 text-sm font-semibold text-slate-900">1024682026</p>
                                    </div>
                                  </div>
                                </div>
                                <div className="rounded-2xl border border-white bg-white/90 p-3 shadow-sm">
                                  <div className="flex items-start gap-3">
                                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
                                      2
                                    </span>
                                    <div className="min-w-0">
                                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                        Nội dung chuyển khoản
                                      </p>
                                      <p className="mt-2 break-all rounded-2xl bg-slate-100 px-3 py-2 text-sm font-bold text-slate-900">
                                        {onlinePaymentReference}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                                <div className="rounded-2xl border border-emerald-100 bg-emerald-100/70 px-3 py-3 text-xs leading-5 text-emerald-900">
                                  <p className="font-semibold">Cách xác nhận</p>
                                  <p className="mt-1">
                                    Chuyển đúng số tiền, giữ nguyên nội dung ở trên, sau đó bấm nút xác nhận để hệ thống ghi nhận đơn hàng đã thanh toán.
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={handleCheckoutSubmit}
                                  disabled={cartStockIssues.length > 0}
                                  className={`w-full rounded-2xl py-3 font-bold text-white transition ${
                                    cartStockIssues.length > 0
                                      ? "cursor-not-allowed bg-gray-400 hover:bg-gray-400"
                                      : "bg-emerald-600 shadow-[0_20px_36px_-18px_rgba(16,185,129,0.85)] hover:bg-emerald-700"
                                  }`}
                                >
                                  Xác nhận thanh toán online
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                     </div>
                     <div className="mb-4 flex items-center justify-between rounded-2xl bg-slate-950 px-4 py-3 font-bold text-white">
                        <span>Tổng cộng:</span>
                        <span className="text-cyan-300">{formatVND(cartTotal)}</span>
                     </div>
                     {checkoutNotice ? (
                       <p className="mb-4 rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                         {checkoutNotice}
                       </p>
                     ) : null}
                     {checkoutForm.payment_method === "cod" ? (
                       <button
                         onClick={handleCheckoutSubmit}
                         disabled={cartStockIssues.length > 0}
                         className={`w-full rounded-xl py-3 font-bold text-white transition ${
                           cartStockIssues.length > 0
                             ? "cursor-not-allowed bg-gray-400 hover:bg-gray-400"
                             : "bg-blue-600 hover:bg-blue-700"
                         }`}
                       >
                         Đặt hàng COD
                       </button>
                     ) : null}
                  </div>
                )}
            </div>
          </div>
        )}

        {selectedToy && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-950/55 backdrop-blur-md" onClick={() => setSelectedToy(null)}></div>
            <div className="animate-rise-in relative z-[111] w-full max-w-5xl overflow-hidden rounded-[36px] border border-white/20 bg-white shadow-[0_36px_110px_-42px_rgba(15,23,42,0.65)]">
              <button
                onClick={() => setSelectedToy(null)}
                className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-white/90 text-2xl text-slate-500 shadow-sm transition hover:border-rose-300 hover:text-rose-500"
                aria-label="Đóng chi tiết sản phẩm"
              >
                &times;
              </button>
              <div className="grid md:grid-cols-[1.08fr_0.92fr]">
                <div className="relative overflow-hidden bg-slate-950">
                  {selectedToy.imageUrl ? (
                    <img src={selectedToy.imageUrl} alt={selectedToy.name} className="h-full min-h-[360px] w-full bg-white object-contain p-6 opacity-90" />
                  ) : (
                    <div className="flex min-h-[360px] items-center justify-center text-slate-300">Không có ảnh</div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-950/85 via-slate-950/45 to-sky-900/70"></div>
                  <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-sky-200">Product spotlight</p>
                    <h3 className="font-display mt-3 text-3xl font-black tracking-tight">{selectedToy.name}</h3>
                    <p className="mt-3 max-w-md text-sm leading-7 text-slate-200">
                      {selectedToy.description || "Sản phẩm được đưa lên overlay riêng để khách có thể ra quyết định nhanh hơn mà không rời khỏi trang chủ."}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col bg-[linear-gradient(180deg,#ffffff_0%,#f8fbff_58%,#eef4ff_100%)] p-6 md:p-8">
                  <div className="mb-4 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-700">{selectedToy.main_category}</span>
                    <span className="rounded-full bg-sky-50 px-3 py-1 font-semibold text-sky-700">{selectedToy.category}</span>
                    <span className="rounded-full bg-violet-50 px-3 py-1 font-semibold text-violet-700">{selectedToy.age_group}</span>
                    <span className={`rounded-full px-3 py-1 font-semibold ${selectedToy.stock > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                      {selectedToy.stock > 0 ? `Còn ${selectedToy.stock} sản phẩm` : 'Hết hàng'}
                    </span>
                  </div>

                  <div className="rounded-[28px] bg-slate-950 px-5 py-4 text-white shadow-[0_22px_50px_-34px_rgba(15,23,42,0.85)]">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-300">Giá hiện tại</p>
                    <div className="mt-2 flex items-end justify-between gap-4">
                      <p className="text-3xl font-black tracking-tight">{formatVND(selectedToy.price)}</p>
                      <p className="text-sm text-slate-300">Mã #{getToyDisplayCode(selectedToy.id)}</p>
                    </div>
                  </div>

                  {selectedToy.stock <= 0 ? (
                    <div className="mt-4 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                      Sản phẩm này hiện đã hết số lượng trong kho. Vui lòng chọn món khác hoặc quay lại sau.
                    </div>
                  ) : null}

                  <div className="mt-5 grid gap-3 rounded-[28px] border border-slate-200 bg-white p-4 text-sm text-slate-700 shadow-[0_18px_45px_-34px_rgba(15,23,42,0.18)]">
                    <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
                      <span>Danh mục chính</span>
                      <span className="font-semibold text-slate-900">{selectedToy.main_category}</span>
                    </div>
                    <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
                      <span>Độ tuổi</span>
                      <span className="font-semibold text-slate-900">{selectedToy.age_group}</span>
                    </div>
                    <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
                      <span>Tồn kho</span>
                      <span className="font-semibold text-slate-900">{selectedToy.stock}</span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span>Trạng thái</span>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${selectedToy.stock > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {selectedToy.stock > 0 ? 'Sẵn sàng giao' : 'Tạm hết hàng'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-auto pt-6">
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <button
                        onClick={() => setSelectedToy(null)}
                        className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                      >
                        Đóng
                      </button>
                      {(authForm.role === 'admin' || authForm.role === 'employee') ? (
                        <>
                          <button
                            onClick={() => {
                              setToyForm({
                                name: selectedToy.name,
                                category: normalizeCategoryForMainCategory(selectedToy.main_category, selectedToy.category),
                                main_category: selectedToy.main_category,
                                age_group: selectedToy.age_group,
                                description: selectedToy.description || "",
                                price: selectedToy.price.toString(),
                                stock: selectedToy.stock.toString(),
                                imageUrl: selectedToy.imageUrl || ""
                              });
                              setEditingId(selectedToy.id);
                              setActiveTab('products');
                              setSelectedToy(null);
                            }}
                            className="flex-1 rounded-2xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white shadow-[0_18px_42px_-30px_rgba(2,132,199,0.9)] transition hover:bg-sky-700"
                          >
                            Sửa sản phẩm
                          </button>
                          {authForm.role === 'admin' && <button
                            onClick={async () => {
                              const toyId = selectedToy.id;
                              setSelectedToy(null);
                              await handleToyDelete(toyId);
                            }}
                            className="flex-1 rounded-2xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700"
                          >
                            Xóa sản phẩm
                          </button>}
                        </>
                      ) : (
                        <button
                          onClick={() => {
                            if (selectedToy.stock <= 0) return;
                            const didAddToCart = addToyToCart(selectedToy, { openCart: true });
                            if (didAddToCart) {
                              setSelectedToy(null);
                            }
                          }}
                          className={`flex-1 rounded-2xl px-4 py-3 text-sm font-semibold text-white transition ${selectedToy.stock > 0 ? 'bg-slate-950 shadow-[0_18px_42px_-30px_rgba(15,23,42,0.85)] hover:bg-slate-800' : 'cursor-not-allowed bg-gray-400 shadow-none'}`}
                          disabled={selectedToy.stock <= 0}
                        >
                          {selectedToy.stock > 0 ? 'Thêm vào giỏ ngay' : 'Hết hàng'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {isEditProfileModalOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsEditProfileModalOpen(false)}></div>
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md relative z-10 animate-fade-in-up">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <span className="text-blue-600">✎</span> Sửa thông tin cá nhân
              </h2>
              <form onSubmit={submitEditProfile} className="space-y-4">
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Họ và tên</label>
                   <input required type="text" value={profileForm.name} onChange={(e) => setProfileForm({...profileForm, name: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                </div>
                {authForm.role === 'customer' && (
                  <>
                    <div>
                       <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
                       <input type="text" value={profileForm.phone} onChange={(e) => setProfileForm({...profileForm, phone: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                    </div>
                    <div>
                       <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                       <input type="email" value={profileForm.email} onChange={(e) => setProfileForm({...profileForm, email: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                    </div>
                    <div>
                       <label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ giao hàng</label>
                       <input type="text" value={profileForm.address} onChange={(e) => setProfileForm({...profileForm, address: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                    </div>
                  </>
                )}
                {authForm.role === 'employee' && (
                  <>
                    <div>
                       <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
                       <input type="text" value={profileForm.phone} onChange={(e) => setProfileForm({...profileForm, phone: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                    </div>
                    <div>
                       <label className="block text-sm font-medium text-gray-700 mb-1">Vị trí (Chức vụ)</label>
                       <input required type="text" value={profileForm.position} onChange={(e) => setProfileForm({...profileForm, position: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                    </div>
                    <div>
                       <label className="block text-sm font-medium text-gray-700 mb-1">Lương (USD)</label>
                       <input required type="number" step="0.01" value={profileForm.salary} onChange={(e) => setProfileForm({...profileForm, salary: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                    </div>
                  </>
                )}
                <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-100">
                   <button type="button" onClick={() => setIsEditProfileModalOpen(false)} className="px-5 py-2.5 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors">Hủy</button>
                   <button type="submit" className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-md shadow-blue-500/30">Lưu Thay Đổi</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {passwordModal}

        <main className="flex-1">
          <section id="hero" className="relative overflow-hidden border-b border-rose-200/70 pb-16 pt-12 sm:pt-16">
            <div className="absolute inset-x-0 top-0 h-[620px] bg-[radial-gradient(circle_at_top_left,_rgba(219,31,54,0.28),_transparent_34%),radial-gradient(circle_at_top_right,_rgba(245,181,31,0.26),_transparent_28%),radial-gradient(circle_at_58%_12%,_rgba(14,165,233,0.18),_transparent_24%),linear-gradient(180deg,rgba(255,255,255,0.62),rgba(255,255,255,0))]"></div>
            <div className="absolute -left-16 top-24 h-56 w-56 rounded-full bg-rose-200/50 blur-3xl"></div>
            <div className="absolute right-0 top-10 h-64 w-64 rounded-full bg-amber-200/50 blur-3xl"></div>
            <div className="absolute left-1/2 top-20 h-40 w-40 -translate-x-1/2 rounded-full bg-sky-200/35 blur-3xl"></div>

            <div className="relative mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:px-8">
              <div className="animate-rise-in max-w-2xl pt-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/90 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-sky-700 shadow-[0_18px_45px_-32px_rgba(15,23,42,0.45)]">
                  <span className="h-2 w-2 rounded-full bg-amber-400"></span>
                  Discovery Arcade
                </div>
                <h2 className="font-display mt-6 text-4xl font-black leading-[1.02] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                  Khám phá đồ chơi
                  <span className="block text-transparent bg-gradient-to-r from-sky-600 via-cyan-500 to-amber-500 bg-clip-text">
                    theo cách sống động hơn
                  </span>
                </h2>
                <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                  Trang chủ mới được thiết kế để phụ huynh nhìn thấy ngay bộ sưu tập nổi bật, lọc nhanh theo độ tuổi
                  và chốt đơn dễ hơn chỉ trong vài thao tác.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a
                    href="#products"
                    className="inline-flex items-center justify-center rounded-full bg-slate-950 px-7 py-4 text-sm font-semibold text-white shadow-[0_22px_60px_-28px_rgba(15,23,42,0.95)] transition hover:-translate-y-0.5 hover:bg-slate-800"
                  >
                    Xem bộ sưu tập nổi bật
                  </a>
                  {!isAuthenticated ? (
                    <button
                      onClick={() => setView('login')}
                      className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-7 py-4 text-sm font-semibold text-slate-700 shadow-[0_18px_45px_-32px_rgba(15,23,42,0.28)] transition hover:border-sky-300 hover:text-sky-700"
                    >
                      Mở tài khoản mua sắm
                    </button>
                  ) : authForm.role !== 'customer' ? (
                    <button
                      onClick={() => setView('dashboard')}
                      className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-7 py-4 text-sm font-semibold text-slate-700 shadow-[0_18px_45px_-32px_rgba(15,23,42,0.28)] transition hover:border-sky-300 hover:text-sky-700"
                    >
                      Vào khu quản trị
                    </button>
                  ) : (
                    <button
                      onClick={openCartPage}
                      className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-7 py-4 text-sm font-semibold text-slate-700 shadow-[0_18px_45px_-32px_rgba(15,23,42,0.28)] transition hover:border-sky-300 hover:text-sky-700"
                    >
                      Xem giỏ hàng của bạn
                    </button>
                  )}
                </div>

                <div className="mt-9 grid gap-4 sm:grid-cols-3">
                  {landingMetrics.map((metric) => (
                    <div
                      key={metric.label}
                      className={`rounded-[22px] border border-white/70 bg-gradient-to-br ${metric.surface} p-4 shadow-[0_18px_45px_-34px_rgba(15,23,42,0.3)]`}
                    >
                      <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-400">{metric.label}</p>
                      <p className="mt-3 text-2xl font-black tracking-tight text-slate-950">{metric.value}</p>
                      <p className="mt-2 text-xs leading-5 text-slate-500">{metric.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="animate-rise-in relative" style={{ animationDelay: "120ms" }}>
                <div className="absolute inset-0 rounded-[34px] bg-gradient-to-br from-sky-500/10 via-transparent to-amber-400/12 blur-2xl"></div>
                {landingPrimaryToy ? (
                  <div className="relative overflow-hidden rounded-[32px] border border-slate-200/80 bg-white shadow-[0_32px_80px_-46px_rgba(15,23,42,0.65)]">
                    <div className="grid overflow-hidden md:grid-cols-[1.05fr_0.95fr]">
                      <div className="relative min-h-[300px] bg-[linear-gradient(135deg,#f8fafc_0%,#ffffff_55%,#e0f2fe_100%)]">
                        {landingPrimaryToy.imageUrl ? (
                          <img
                            src={landingPrimaryToy.imageUrl}
                            alt={landingPrimaryToy.name}
                            className="absolute inset-0 h-full w-full object-contain p-6"
                          />
                        ) : null}
                        <div className="absolute left-5 top-5 rounded-full bg-white/92 px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm">
                          #{getToyDisplayCode(landingPrimaryToy.id)}
                        </div>
                      </div>

                      <div className="flex min-h-[300px] flex-col justify-between p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-sky-700">
                          Gợi ý trong ngày
                          </div>
                          <div className="rounded-full bg-amber-400 px-4 py-2 text-sm font-black text-slate-950">
                            {formatVND(landingPrimaryToy.price)}
                          </div>
                        </div>

                        <div className="mt-8">
                          <div className="mb-4 flex flex-wrap gap-2 text-xs font-semibold">
                            <span className="rounded-full bg-sky-50 px-3 py-1 text-sky-700">{landingPrimaryToy.main_category}</span>
                            <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-700">{landingPrimaryToy.age_group}</span>
                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">
                              {Number(landingPrimaryToy.stock) > 0 ? `Còn ${landingPrimaryToy.stock} sản phẩm` : "Tạm hết hàng"}
                            </span>
                          </div>
                          <h3 className="font-display text-3xl font-black leading-tight tracking-tight text-slate-950">
                            {landingPrimaryToy.name}
                          </h3>
                          <p className="mt-3 text-sm leading-7 text-slate-600">
                            {landingPrimaryToy.description || "Sản phẩm nổi bật phù hợp để kéo sự chú ý ngay từ màn hình đầu tiên của trang chủ."}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="relative overflow-hidden rounded-[32px] border border-slate-200/80 bg-slate-950 p-7 text-white shadow-[0_35px_90px_-42px_rgba(15,23,42,0.85)]">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.34),_transparent_38%),radial-gradient(circle_at_bottom_right,_rgba(245,158,11,0.28),_transparent_32%)]"></div>
                    <div className="relative">
                      <div className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-sky-200">
                        Hero showcase
                      </div>
                      <h3 className="font-display mt-6 text-3xl font-black tracking-tight">
                        Không gian trưng bày dành cho sản phẩm nổi bật
                      </h3>
                      <p className="mt-4 text-sm leading-7 text-slate-200">
                        Khi dữ liệu sản phẩm tải xong, khu vực này sẽ tự hiển thị mẫu được dùng để tạo điểm nhấn cho trang.
                      </p>
                    </div>
                  </div>
                )}

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {landingSecondaryToys.length > 0 ? (
                    landingSecondaryToys.map((toy) => (
                      <button
                        key={toy.id}
                        type="button"
                        onClick={() => setSelectedToy(toy)}
                      className="landing-stagger group overflow-hidden rounded-[24px] border border-slate-200 bg-white p-4 text-left shadow-[0_18px_46px_-34px_rgba(15,23,42,0.3)] transition hover:-translate-y-1 hover:border-sky-300"
                      >
                        <div className="flex items-start gap-4">
                          <div className="h-20 w-20 overflow-hidden rounded-2xl bg-white ring-1 ring-slate-100">
                            {toy.imageUrl ? (
                              <img src={toy.imageUrl} alt={toy.name} className="h-full w-full object-contain p-1.5 transition duration-500 group-hover:scale-105" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-slate-400">No image</div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">{toy.main_category}</p>
                            <h4 className="mt-2 line-clamp-2 text-base font-bold text-slate-900">{toy.name}</h4>
                            <div className="mt-3 flex items-center justify-between gap-3">
                              <span className="text-sm font-black text-sky-700">{formatVND(toy.price)}</span>
                              <span className="text-xs font-semibold text-slate-500">#{getToyDisplayCode(toy.id)}</span>
                            </div>
                          </div>
                        </div>
                      </button>
                    ))
                  ) : (
                    <>
                      <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_20px_50px_-34px_rgba(15,23,42,0.35)]">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">Mua nhanh</p>
                        <p className="mt-3 text-lg font-bold text-slate-900">Bộ lọc theo độ tuổi và danh mục</p>
                        <p className="mt-2 text-sm leading-6 text-slate-500">Phần sản phẩm bên dưới được thiết kế lại để phụ huynh chọn đúng món nhanh hơn.</p>
                      </div>
                      <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_20px_50px_-34px_rgba(15,23,42,0.35)]">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">Kho sẵn sàng</p>
                        <p className="mt-3 text-lg font-bold text-slate-900">{landingReadyToShipCount} sản phẩm có thể giao</p>
                        <p className="mt-2 text-sm leading-6 text-slate-500">Thông tin tồn kho được đưa lên bề mặt card để quyết định mua nhanh hơn.</p>
                      </div>
                    </>
                  )}
                </div>
                </div>
              </div>
          </section>

          <section className="py-8">
            <div className="mx-auto grid max-w-7xl gap-4 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
              {LANDING_PROMISES.map((item) => (
                <div
                  key={item.title}
                  className="landing-stagger rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_45px_-34px_rgba(15,23,42,0.28)]"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">Điểm nâng cấp</p>
                  <h3 className="mt-3 text-xl font-bold text-slate-950">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-500">{item.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="collections" className="py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                  <p className="text-sm font-semibold uppercase tracking-[0.32em] text-sky-700">Danh mục spotlight</p>
                  <h2 className="font-display mt-3 text-4xl font-black tracking-[-0.03em] text-slate-950 sm:text-5xl">
                    Điều hướng để xem nhanh các loại sản phẩm
                  </h2>
                </div>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-end lg:max-w-xl">
                  <div className="flex items-center gap-3 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => scrollCollections('left')}
                      disabled={!canScrollCollectionsLeft}
                      className={`flex h-14 w-14 items-center justify-center rounded-full border text-2xl transition ${
                        canScrollCollectionsLeft
                          ? 'border-slate-300 bg-white text-slate-700 shadow-[0_18px_42px_-30px_rgba(15,23,42,0.3)] hover:-translate-x-0.5 hover:border-sky-400 hover:text-sky-700'
                          : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-300'
                      }`}
                      aria-label="Xem loại sản phẩm trước"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollCollections('right')}
                      disabled={!canScrollCollectionsRight}
                      className={`flex h-14 w-14 items-center justify-center rounded-full border text-2xl transition ${
                        canScrollCollectionsRight
                          ? 'border-slate-300 bg-white text-slate-700 shadow-[0_18px_42px_-30px_rgba(15,23,42,0.3)] hover:translate-x-0.5 hover:border-sky-400 hover:text-sky-700'
                          : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-300'
                      }`}
                      aria-label="Xem loại sản phẩm tiếp theo"
                    >
                      →
                    </button>
                  </div>
                </div>
              </div>

                <div
                  ref={collectionScrollRef}
                  onScroll={updateCollectionScrollState}
                  className="flex gap-6 overflow-x-auto pb-4 scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                >
                {landingCollectionSummary.map((item, index) => (
                  <article
                    key={item.badge}
                    className={`landing-stagger group relative w-[88%] shrink-0 snap-start overflow-hidden rounded-[30px] border ${item.border} bg-white p-6 shadow-[0_24px_60px_-36px_rgba(15,23,42,0.32)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_34px_90px_-44px_rgba(15,23,42,0.42)] sm:w-[calc(50%-0.75rem)] xl:w-[calc(33.333%-1rem)]`}
                    style={{ animationDelay: `${index * 90}ms` }}
                  >
                    <div className={`absolute inset-x-0 top-0 h-32 bg-gradient-to-br ${item.accent}`}></div>
                    <div className="relative">
                      <div className="flex items-center justify-between gap-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.chip}`}>{item.category}</span>
                        <span className="text-sm font-black text-slate-300">{item.badge}</span>
                      </div>
                      <h3 className="mt-8 text-2xl font-black tracking-tight text-slate-950">{item.title}</h3>
                      <p className="mt-3 min-h-[84px] text-sm leading-7 text-slate-500">{item.description}</p>
                      <div className="mt-8 flex items-end justify-between gap-4 border-t border-slate-100 pt-5">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">Đang hiển thị</p>
                          <p className="mt-2 text-2xl font-black text-slate-950">{item.total || "..."}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedMainCategory(item.category);
                            document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }}
                          className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-sky-300 hover:text-sky-700"
                        >
                          Lọc ngay
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section id="products" className="py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-end">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.32em] text-sky-700">Khu mua sắm</p>
                  <h2 className="font-display mt-3 text-4xl font-black tracking-[-0.03em] text-slate-950 sm:text-5xl">
                    Sản phẩm nổi bật với nhịp duyệt rõ ràng hơn
                  </h2>
                  <p className="mt-4 max-w-xl text-base leading-8 text-slate-600">
                    Bộ lọc, thẻ trạng thái và điều hướng ngang được đưa lên cùng một nhịp giao diện để khách không cảm thấy
                    phần danh sách bị phẳng như bản cũ.
                  </p>
                </div>

                <div className="rounded-[32px] border border-slate-200 bg-white/90 p-6 shadow-[0_24px_60px_-36px_rgba(15,23,42,0.3)]">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">Kết quả lọc</p>
                      <p className="mt-3 text-3xl font-black tracking-tight text-slate-950">{filteredPublicToys.length}</p>
                      <p className="mt-2 text-sm text-slate-500">sản phẩm phù hợp với lựa chọn hiện tại</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">Danh mục đang xem</p>
                      <p className="mt-3 text-lg font-bold text-slate-950">{selectedMainCategory}</p>
                      <p className="mt-2 text-sm text-slate-500">giúp khách tập trung hơn vào ý định mua</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-10 grid gap-4 rounded-[32px] border border-slate-200 bg-white/90 p-5 shadow-[0_24px_60px_-40px_rgba(15,23,42,0.28)] md:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Danh mục chính</label>
                  <select value={selectedMainCategory} onChange={(e) => setSelectedMainCategory(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100">
                    {MAIN_CATEGORY_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Độ tuổi</label>
                  <select value={selectedAgeGroup} onChange={(e) => setSelectedAgeGroup(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100">
                    {AGE_GROUP_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Sắp xếp</label>
                  <select value={selectedPriceSort} onChange={(e) => setSelectedPriceSort(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100">
                    {PRICE_SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </div>
              </div>

              <div className="relative mt-10">
                <div className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden items-center md:flex">
                  <button
                    type="button"
                    onClick={() => scrollPublicProducts('left')}
                    disabled={!canScrollPublicProductsLeft}
                    className={`pointer-events-auto flex h-14 w-14 -translate-x-[38%] items-center justify-center rounded-full border-2 transition ${
                      canScrollPublicProductsLeft
                        ? 'border-rose-600 bg-white text-rose-600 shadow-[0_20px_55px_-34px_rgba(190,24,93,0.55)] hover:-translate-x-[45%] hover:bg-rose-50'
                        : 'cursor-not-allowed border-slate-200 bg-white/90 text-slate-300'
                    }`}
                    aria-label="Xem sản phẩm trước"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M12.78 4.22a.75.75 0 010 1.06L8.06 10l4.72 4.72a.75.75 0 11-1.06 1.06l-5.25-5.25a.75.75 0 010-1.06l5.25-5.25a.75.75 0 011.06 0z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
                <div className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden items-center md:flex">
                  <button
                    type="button"
                    onClick={() => scrollPublicProducts('right')}
                    disabled={!canScrollPublicProductsRight}
                    className={`pointer-events-auto flex h-14 w-14 translate-x-[38%] items-center justify-center rounded-full border-2 transition ${
                      canScrollPublicProductsRight
                        ? 'border-rose-600 bg-white text-rose-600 shadow-[0_20px_55px_-34px_rgba(190,24,93,0.55)] hover:translate-x-[45%] hover:bg-rose-50'
                        : 'cursor-not-allowed border-slate-200 bg-white/90 text-slate-300'
                    }`}
                    aria-label="Xem sản phẩm tiếp theo"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M7.22 15.78a.75.75 0 010-1.06L11.94 10 7.22 5.28a.75.75 0 111.06-1.06l5.25 5.25a.75.75 0 010 1.06l-5.25 5.25a.75.75 0 01-1.06 0z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
                <div
                  ref={publicProductsScrollRef}
                  onScroll={updatePublicProductsScrollState}
                  className="flex gap-8 overflow-x-auto pb-4 scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                >
                {filteredPublicToys.map((toy) => (
                  <div key={toy.id} className="landing-stagger group flex w-[85%] shrink-0 snap-start flex-col overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-[0_24px_65px_-38px_rgba(15,23,42,0.34)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_34px_90px_-44px_rgba(15,23,42,0.42)] sm:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.35rem)] xl:w-[calc(25%-1.5rem)]">
                    <div className="relative h-64 overflow-hidden bg-[linear-gradient(135deg,#f8fafc_0%,#ffffff_52%,#eff6ff_100%)]">
                      {toy.imageUrl ? (
                        <img src={toy.imageUrl} alt={toy.name} className="h-full w-full object-contain p-4 transition-transform duration-700 ease-out group-hover:scale-105" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-gray-400">Không có ảnh</div>
                      )}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white/75 to-transparent"></div>
                      <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm">
                        #{getToyDisplayCode(toy.id)}
                      </div>
                      <div className="absolute right-4 top-4 rounded-full bg-amber-400 px-4 py-2 text-sm font-black text-slate-950 shadow-[0_18px_42px_-30px_rgba(245,158,11,0.9)]">
                        {formatVND(toy.price)}
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <div className="mb-4 flex flex-wrap gap-2 text-xs font-semibold">
                        <span className="rounded-full bg-sky-50 px-3 py-1 text-sky-700">{toy.main_category}</span>
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-700">{toy.category}</span>
                        <span className="rounded-full bg-violet-50 px-3 py-1 text-violet-700">{toy.age_group}</span>
                      </div>
                      <h3 className="text-xl font-black leading-snug tracking-tight text-slate-950 line-clamp-2">{toy.name}</h3>
                      <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-500">
                        {toy.description || "Card sản phẩm mới ưu tiên thông tin cô đọng, dễ quét và vẫn giữ được cảm giác nổi bật."}
                      </p>

                      <div className="mt-5 rounded-[24px] bg-slate-50 p-4 text-sm text-slate-600">
                        <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
                          <span>Tồn kho</span>
                          <span className="font-semibold text-slate-950">{toy.stock}</span>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-3">
                          <span>Trạng thái</span>
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${Number(toy.stock) > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                            {Number(toy.stock) > 0 ? 'Sẵn sàng giao' : 'Tạm hết hàng'}
                          </span>
                        </div>
                      </div>

                      <div className="mt-auto pt-5">
                        <button
                          onClick={() => setSelectedToy(toy)}
                          className="mb-3 w-full rounded-2xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700 transition hover:border-sky-300 hover:text-sky-700"
                        >
                          Xem chi tiết sản phẩm
                        </button>
                        {(!isAuthenticated || authForm.role !== 'customer') ? (
                          <button onClick={() => setView('login')} className="w-full rounded-2xl bg-slate-950 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">
                            Đăng nhập để mua ngay
                          </button>
                        ) : (
                          <button onClick={() => addToyToCart(toy)} disabled={toy.stock <= 0} className={`w-full rounded-2xl py-3 text-sm font-semibold text-white transition ${toy.stock > 0 ? 'bg-sky-600 shadow-[0_18px_42px_-30px_rgba(2,132,199,0.9)] hover:bg-sky-700' : 'cursor-not-allowed bg-gray-400 shadow-none'}`}>
                            {toy.stock > 0 ? 'Thêm vào giỏ' : 'Hết hàng'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {filteredPublicToys.length === 0 && (
                  <div className="w-full rounded-[32px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-slate-500 shadow-[0_24px_60px_-40px_rgba(15,23,42,0.24)]">
                    Không có sản phẩm phù hợp với bộ lọc hiện tại.
                  </div>
                )}
                </div>
              </div>
            </div>
          </section>

          {/* Hero Section */}
          <section id="legacy-hero" className="hidden">
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1596461404969-9ce20c71c738?q=80&w=2070')] bg-cover bg-center opacity-30 mix-blend-overlay"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent"></div>
            <div className="relative max-w-5xl mx-auto px-4 text-center">
              <h2 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 drop-shadow-lg">Thế Giới Đồ Chơi <span className="text-amber-400">Diệu Kỳ</span></h2>
              <p className="mt-4 text-xl md:text-2xl text-slate-300 max-w-3xl mx-auto mb-12 font-light leading-relaxed drop-shadow">Khám phá hàng ngàn món đồ chơi giáo dục, giải trí cho mọi lứa tuổi. Mang lại niềm vui bất tận và chắp cánh ước mơ cho bé yêu.</p>
              <a href="#products" className="inline-block bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold px-10 py-4 rounded-full text-xl transition-all hover:scale-105 shadow-xl shadow-amber-500/30 ring-4 ring-amber-400/20">
                Khám Phá Ngay
              </a>
            </div>
          </section>

          {/* Public Products Section */}
          <section id="legacy-products" className="hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight">Sản Phẩm Nổi Bật</h2>
                <div className="w-24 h-1.5 bg-blue-600 mx-auto mt-6 rounded-full"></div>
              </div>
              
              <div className="mb-10 grid gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Danh mục chính</label>
                  <select value={selectedMainCategory} onChange={(e) => setSelectedMainCategory(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500">
                    {MAIN_CATEGORY_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Độ tuổi</label>
                  <select value={selectedAgeGroup} onChange={(e) => setSelectedAgeGroup(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500">
                    {AGE_GROUP_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Sắp xếp</label>
                  <select value={selectedPriceSort} onChange={(e) => setSelectedPriceSort(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500">
                    {PRICE_SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </div>
              </div>
              {filteredPublicToys.length > 0 && (
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-600">Toàn bộ sản phẩm</p>
                    <p className="mt-1 text-sm text-slate-500">Dùng mũi tên để lướt qua tất cả {filteredPublicToys.length} món đồ chơi.</p>
                  </div>
                  <div className="flex items-center gap-3 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => scrollPublicProducts('left')}
                      disabled={!canScrollPublicProductsLeft}
                      className={`flex h-12 w-12 items-center justify-center rounded-full border text-2xl transition-all ${
                        canScrollPublicProductsLeft
                          ? 'border-slate-300 bg-white text-slate-700 shadow-sm hover:-translate-x-0.5 hover:border-blue-500 hover:text-blue-600'
                          : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-300'
                      }`}
                      aria-label="Xem sản phẩm trước"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollPublicProducts('right')}
                      disabled={!canScrollPublicProductsRight}
                      className={`flex h-12 w-12 items-center justify-center rounded-full border text-2xl transition-all ${
                        canScrollPublicProductsRight
                          ? 'border-slate-300 bg-white text-slate-700 shadow-sm hover:translate-x-0.5 hover:border-blue-500 hover:text-blue-600'
                          : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-300'
                      }`}
                      aria-label="Xem sản phẩm tiếp theo"
                    >
                      →
                    </button>
                  </div>
                </div>
              )}
              <div
                data-legacy-scroll="true"
                className="flex gap-8 overflow-x-auto pb-4 scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              >
                {filteredPublicToys.map(toy => (
                  <div key={toy.id} className="group flex w-[85%] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:shadow-2xl sm:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.35rem)] xl:w-[calc(25%-1.5rem)]">
                    <div className="relative h-60 overflow-hidden bg-[linear-gradient(135deg,#f8fafc_0%,#ffffff_52%,#eff6ff_100%)]">
                      {toy.imageUrl ? (
                        <img src={toy.imageUrl} alt={toy.name} className="h-full w-full object-contain p-4 transition-transform duration-700 ease-out group-hover:scale-110" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-gray-400">Không có ảnh</div>
                      )}
                      <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md px-4 py-1.5 rounded-full text-sm font-black text-blue-600 shadow-md">
                        {formatVND(toy.price)}
                      </div>
                    </div>
                    <div className="p-6 flex-1 flex flex-col">
                      <div className="mb-3 flex flex-wrap gap-2 text-xs font-semibold">
                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-700">{toy.main_category}</span>
                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-blue-700">{toy.category}</span>
                        <span className="rounded-full bg-violet-50 px-2.5 py-1 text-violet-700">{toy.age_group}</span>
                      </div>
                      <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2 leading-snug">{toy.name}</h3>
                      <div className="mb-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                        <p>Mã SP: <span className="font-semibold text-slate-900">#{getToyDisplayCode(toy.id)}</span></p>
                        <p>Tồn kho: <span className="font-semibold text-slate-900">{toy.stock}</span></p>
                        <p>Trạng thái: <span className="font-semibold text-slate-900">{toy.stock > 0 ? 'Sẵn sàng giao' : 'Tạm hết hàng'}</span></p>
                      </div>
                      {toy.description ? (
                        <p className="text-sm text-gray-500 mb-2 line-clamp-3">{toy.description}</p>
                      ) : null}
                      <div className="mt-auto pt-4">
                        <p className="text-xs text-gray-400 mb-4">Còn lại: {toy.stock}</p>
                        <button
                          onClick={() => setSelectedToy(toy)}
                          className="w-full mb-3 py-3 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold rounded-xl transition-colors duration-300 border border-blue-200 shadow-sm"
                        >
                          Xem chi tiết sản phẩm
                        </button>
                        {(!isAuthenticated || authForm.role !== 'customer') ? (
                          <button onClick={() => setView('login')} className="w-full py-3 bg-gray-50 hover:bg-blue-600 hover:text-white text-gray-700 font-semibold rounded-xl transition-colors duration-300 border border-gray-200 hover:border-blue-600 shadow-sm">
                            Đăng nhập để Mua
                          </button>
                        ) : (
                          <button onClick={() => addToyToCart(toy)} disabled={toy.stock <= 0} className={`w-full py-3 text-white font-semibold rounded-xl transition-colors ${toy.stock > 0 ? 'bg-blue-600 hover:bg-blue-700 shadow-sm shadow-blue-500/30' : 'bg-gray-400 cursor-not-allowed shadow-none'}`}>
                            {toy.stock > 0 ? 'Thêm vào giỏ' : 'Hết hàng'}
                          </button>
                        )}
                        {toy.stock <= 0 ? (
                          <p className="mt-3 text-xs font-semibold text-red-600">
                            Thông báo: sản phẩm này hiện đã hết số lượng trong kho.
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ))}
                {filteredPublicToys.length === 0 && (
                  <div className="w-full rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-slate-500">
                    Không có sản phẩm phù hợp với bộ lọc hiện tại.
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* About Section */}
          <section id="legacy-about" className="hidden">
            <div className="absolute top-0 left-0 w-64 h-64 bg-blue-50 rounded-full blur-3xl opacity-50 -translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-50 rounded-full blur-3xl opacity-50 translate-x-1/3 translate-y-1/3"></div>
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                <div>
                  <h2 className="text-4xl font-extrabold text-gray-900 mb-8 tracking-tight">Về <span className="text-blue-600">Toy Store</span></h2>
                  <p className="text-lg text-gray-600 mb-6 leading-relaxed">Toy Store tự hào là đơn vị cung cấp đồ chơi chính hãng hàng đầu, mang đến những sản phẩm không chỉ có tính giải trí cao mà còn giúp trẻ phát triển trí tuệ toàn diện.</p>
                  <p className="text-lg text-gray-600 mb-10 leading-relaxed">Với đội ngũ tận tâm và hệ thống mua sắm trực tuyến hiện đại, chúng tôi cam kết mang đến trải nghiệm tuyệt vời nhất cho bạn và gia đình.</p>
                  <div className="flex gap-12">
                    <div className="flex flex-col">
                      <span className="text-5xl font-black text-blue-600 mb-2">5k<span className="text-3xl text-blue-400">+</span></span>
                      <span className="text-base font-semibold text-gray-500 uppercase tracking-wider">Khách Hàng</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-5xl font-black text-amber-500 mb-2">1k<span className="text-3xl text-amber-400">+</span></span>
                      <span className="text-base font-semibold text-gray-500 uppercase tracking-wider">Sản Phẩm</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-6 relative">
                  <img src="https://images.pexels.com/photos/3663060/pexels-photo-3663060.jpeg?auto=compress&cs=tinysrgb&w=800" alt="Cửa hàng" className="rounded-3xl shadow-2xl w-full h-80 object-cover z-10 relative mt-12" />
                  <img src="https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?q=80&w=1000" alt="Đồ chơi" className="rounded-3xl shadow-2xl w-full h-80 object-cover z-20 relative -mt-12 border-8 border-white" />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-4/5 h-4/5 bg-blue-600/5 rounded-full blur-2xl -z-10"></div>
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer
          id="contact"
          className="relative overflow-hidden border-t border-fuchsia-400/20 bg-[radial-gradient(circle_at_top_left,_rgba(244,63,94,0.24),_transparent_24%),radial-gradient(circle_at_top_right,_rgba(245,158,11,0.18),_transparent_22%),radial-gradient(circle_at_bottom_left,_rgba(56,189,248,0.18),_transparent_26%),linear-gradient(160deg,#16061f_0%,#0c1633_46%,#17070c_100%)] text-slate-200"
        >
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0))]"></div>
          <div className="pointer-events-none absolute -left-20 top-10 h-56 w-56 rounded-full bg-rose-500/12 blur-3xl"></div>
          <div className="pointer-events-none absolute right-0 top-0 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl"></div>
          <div className="pointer-events-none absolute bottom-0 left-1/3 h-48 w-48 rounded-full bg-sky-500/10 blur-3xl"></div>
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-[0.95fr_0.8fr_1.05fr]">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.32em] text-rose-300">Thông tin liên hệ</p>
                <h3 className="font-display mt-4 text-3xl font-black tracking-tight text-white">Toy Store luôn sẵn sàng hỗ trợ.</h3>
                <div className="mt-6 space-y-4">
                  {STORE_CONTACT_ITEMS.map((item) => (
                    <div key={`${item.label}-${item.value}`} className="flex items-start gap-3 text-sm leading-7 text-slate-300">
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/10 text-base shadow-sm backdrop-blur">
                        {item.icon}
                      </span>
                      <div>
                        <p className="font-semibold text-white">{item.label}</p>
                        {('href' in item && item.href) ? (
                          <a href={'href' in item ? (item.href as string) : undefined} className="transition hover:text-rose-200">
                            {item.value}
                          </a>
                        ) : (
                          <p>{item.value}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.32em] text-rose-300">Điều khoản và chính sách</p>
                <div className="mt-6 flex flex-col gap-3">
                  {FOOTER_POLICY_ITEMS.map((item) => (
                    <div
                      key={item}
                      className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-200 shadow-[0_18px_42px_-36px_rgba(0,0,0,0.45)] backdrop-blur"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.32em] text-rose-300">Hệ thống cửa hàng</p>
                <div className="mt-6 overflow-hidden rounded-[32px] border border-white/10 bg-white/5 p-6 shadow-[0_30px_80px_-46px_rgba(0,0,0,0.52)] backdrop-blur">
                  <div className="relative overflow-hidden rounded-[28px] border border-white/20 bg-[linear-gradient(135deg,#db1f36_0%,#f04f63_40%,#f78b2d_72%,#f5b51f_100%)] p-6 text-white shadow-[0_24px_70px_-38px_rgba(219,31,54,0.58)]">
                    <div className="absolute -right-6 -top-8 h-24 w-24 rounded-full bg-white/18 blur-2xl"></div>
                    <div className="absolute -left-8 bottom-0 h-20 w-20 rounded-full bg-white/15 blur-2xl"></div>
                    <div className="relative flex items-center gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-white/95 text-lg font-black text-rose-600 shadow-sm">
                        TS
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/80">Toy Store</p>
                        <h4 className="mt-1 text-2xl font-black tracking-tight">Cửa hàng trung tâm</h4>
                      </div>
                    </div>
                    <p className="relative mt-6 max-w-md text-sm leading-7 text-white/90">
                      Không gian mua sắm trực quan hơn, dễ liên hệ hơn và đồng bộ với trải nghiệm thương hiệu của toàn bộ trang chủ.
                    </p>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-[24px] border border-white/10 bg-slate-950/50 p-4 shadow-sm">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">Khu vực phục vụ</p>
                      <p className="mt-3 text-lg font-black text-white">Quận 1, TP. Hồ Chí Minh</p>
                    </div>
                    <div className="rounded-[24px] border border-white/10 bg-slate-950/50 p-4 shadow-sm">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">Mở cửa</p>
                      <p className="mt-3 text-lg font-black text-white">Mỗi ngày trong tuần</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-12 border-t border-white/10 pt-6 text-sm leading-7 text-slate-400">
              <p>Bản quyền website Toy Store thuộc hệ thống quản lý cửa hàng đồ chơi nội bộ.</p>
              <p>Địa chỉ liên hệ: 123 Đường Điện Biên Phủ, Quận 1, TP. Hồ Chí Minh · Điện thoại: 0909 123 456 · Email: lienhe@toystore.vn</p>
            </div>
          </div>
        </footer>

        <footer className="hidden">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h3 className="text-3xl font-bold text-white mb-6 flex items-center justify-center gap-2">
              <span className="text-amber-400">❖</span> Toy Store
            </h3>
            <p className="mb-8 text-lg font-light text-slate-300">Cùng nhau xây dựng tương lai tươi sáng cho thế hệ trẻ.</p>
            <div className="w-full h-px bg-slate-800 mb-8 max-w-sm mx-auto"></div>
            <p className="text-sm">© 2026 Toy Store Management. Đã đăng ký bản quyền toàn cầu.</p>
          </div>
        </footer>
      </div>
    );
  }

  if (view === "cart") {
    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.16),_transparent_32%),linear-gradient(180deg,#f8fbff_0%,#eef4ff_48%,#f8fafc_100%)] text-slate-900">
        <header className="sticky top-0 z-50 border-b border-white/60 bg-white/90 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-4">
              <button
                onClick={returnToLanding}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-blue-300 hover:text-blue-700"
              >
                <span>&larr;</span>
                Tiếp tục mua sắm
              </button>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-600">Checkout</p>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">Giỏ hàng và thanh toán</h1>
              </div>
            </div>
            <div className="hidden rounded-2xl border border-slate-200 bg-white px-4 py-3 text-right shadow-sm sm:block">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Tổng quan</p>
              <p className="mt-1 text-sm font-semibold text-slate-700">{cartItems.length} sản phẩm</p>
              <p className="text-lg font-bold text-blue-600">{formatVND(cartTotal)}</p>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="mb-8 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm leading-6 text-slate-600">
                Xem lại sản phẩm, cập nhật số lượng và hoàn tất thanh toán trên một trang riêng thay vì thanh trượt bên cạnh.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 self-start rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200">
              <span className="text-blue-600">{cartItems.reduce((sum, item) => sum + item.quantity, 0)}</span>
              món trong đơn hiện tại
            </div>
          </div>

          {cartItems.length === 0 ? (
            <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white/80 px-6 py-16 text-center shadow-sm backdrop-blur">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h2l1.2 6h11.7l2.1-4.5H7.1M8 19a1.5 1.5 0 110 3 1.5 1.5 0 010-3zm9 0a1.5 1.5 0 110 3 1.5 1.5 0 010-3zM6.5 10.5l-.7 2.8A1.5 1.5 0 007.25 15H18" />
                </svg>
              </div>
              <h2 className="mt-5 text-2xl font-bold text-slate-900">Giỏ hàng của bạn đang trống</h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-500">
                Hãy quay lại trang chủ, chọn thêm vài món đồ chơi phù hợp rồi quay lại đây để hoàn tất đơn hàng.
              </p>
              <button
                onClick={returnToLanding}
                className="mt-6 inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:bg-blue-700"
              >
                Quay lại mua sắm
              </button>
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)]">
              <section className="space-y-4">
                <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Sản phẩm đã chọn</p>
                      <h2 className="mt-1 text-xl font-bold text-slate-900">Danh sách sản phẩm trong giỏ</h2>
                    </div>
                    <div className="rounded-2xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-600">
                      {cartItems.length} dòng sản phẩm
                    </div>
                  </div>
                </div>

                {cartItems.map((item, index) => {
                  const stockMessage = getStockMessageForItem(item.toyId, item.quantity, item.toyName);

                  return (
                    <article key={`${item.toyId}-${index}`} className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
                      <div className="flex flex-col gap-5 sm:flex-row">
                        <div className="h-28 w-full overflow-hidden rounded-3xl bg-slate-100 sm:w-28">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.toyName} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-sm text-slate-400">Không có ảnh</div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">
                                Mã #{getToyDisplayCode(item.toyId)}
                              </p>
                              <h3 className="mt-1 text-lg font-bold text-slate-900">{item.toyName}</h3>
                              <p className="mt-1 text-sm font-semibold text-blue-600">{formatVND(item.price)} / sản phẩm</p>
                            </div>
                            <button
                              onClick={() => {
                                setCheckoutError("");
                                setCartItems((prev) => prev.filter((product) => product.toyId !== item.toyId));
                              }}
                              className="inline-flex items-center justify-center rounded-full border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                              title="Xóa sản phẩm"
                            >
                              Xóa
                            </button>
                          </div>

                          {stockMessage ? (
                            <p className="mt-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                              {stockMessage}
                            </p>
                          ) : (
                            <p className="mt-3 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                              Sản phẩm sẵn sàng giao hàng.
                            </p>
                          )}

                          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Số lượng</p>
                              <div className="inline-flex items-center overflow-hidden rounded-2xl border border-slate-200 bg-white">
                                <button
                                  onClick={() => updateCartItemQuantity(item.toyId, item.quantity - 1)}
                                  className="px-4 py-2 text-lg text-slate-600 transition hover:bg-slate-50"
                                >
                                  -
                                </button>
                                <input
                                  type="number"
                                  min={1}
                                  value={item.quantity}
                                  onChange={(e) => updateCartItemQuantity(item.toyId, Number(e.target.value))}
                                  className="w-16 border-x border-slate-200 py-2 text-center text-sm font-semibold outline-none"
                                />
                                <button
                                  onClick={() => updateCartItemQuantity(item.toyId, item.quantity + 1)}
                                  className="px-4 py-2 text-lg text-slate-600 transition hover:bg-slate-50"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                            <div className="rounded-2xl bg-slate-100 px-4 py-3 text-right">
                              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Tạm tính</p>
                              <p className="mt-1 text-lg font-bold text-slate-900">
                                {formatVND(item.price * item.quantity)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>

              <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
                <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Giao hàng</p>
                    <h2 className="mt-1 text-xl font-bold text-slate-900">Thông tin nhận hàng</h2>
                  </div>
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Người nhận hàng"
                      value={checkoutForm.recipient_name}
                      onChange={(e) => setCheckoutForm({ ...checkoutForm, recipient_name: e.target.value })}
                      className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                    <input
                      type="text"
                      placeholder="Số điện thoại"
                      value={checkoutForm.recipient_phone}
                      onChange={(e) => setCheckoutForm({ ...checkoutForm, recipient_phone: e.target.value })}
                      className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                    <textarea
                      placeholder="Địa chỉ giao hàng"
                      value={checkoutForm.shipping_address}
                      onChange={(e) => setCheckoutForm({ ...checkoutForm, shipping_address: e.target.value })}
                      className="min-h-24 w-full resize-none rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                    <textarea
                      placeholder="Ghi chú đơn hàng"
                      value={checkoutForm.note}
                      onChange={(e) => setCheckoutForm({ ...checkoutForm, note: e.target.value })}
                      className="min-h-24 w-full resize-none rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">Phương thức thanh toán</p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Chọn cách thanh toán phù hợp rồi hoàn tất đơn hàng trên trang này.
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${
                        checkoutForm.payment_method === "online"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-blue-50 text-blue-700"
                      }`}
                    >
                      {checkoutForm.payment_method === "online" ? "Online" : "COD"}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setCheckoutForm({ ...checkoutForm, payment_method: "cod" })}
                      className={`rounded-2xl border px-3 py-3 text-left transition ${
                        checkoutForm.payment_method === "cod"
                          ? "border-blue-600 bg-blue-50 text-blue-700 shadow-[0_16px_32px_-24px_rgba(37,99,235,0.95)]"
                          : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50/40"
                      }`}
                    >
                      <span
                        className={`mb-3 flex h-10 w-10 items-center justify-center rounded-2xl ${
                          checkoutForm.payment_method === "cod"
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5h18m-15 4h.01M7 16h3m-7-8.5v9A2.5 2.5 0 005.5 19h13a2.5 2.5 0 002.5-2.5v-9A2.5 2.5 0 0018.5 5h-13A2.5 2.5 0 003 7.5z" />
                        </svg>
                      </span>
                      <span className="block text-sm font-bold">Thanh toán khi nhận hàng</span>
                      <span className="mt-1 block text-xs leading-5 text-inherit/80">
                        Nhận hàng trước, thanh toán sau khi shipper giao tới nơi.
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCheckoutForm({ ...checkoutForm, payment_method: "online" })}
                      className={`rounded-2xl border px-3 py-3 text-left transition ${
                        checkoutForm.payment_method === "online"
                          ? "border-emerald-600 bg-emerald-50 text-emerald-700 shadow-[0_16px_32px_-24px_rgba(16,185,129,0.95)]"
                          : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50/40"
                      }`}
                    >
                      <span
                        className={`mb-3 flex h-10 w-10 items-center justify-center rounded-2xl ${
                          checkoutForm.payment_method === "online"
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18m7-9H5m2.5-5.5L16.5 12l-9 5.5" />
                        </svg>
                      </span>
                      <span className="block text-sm font-bold">Thanh toán online</span>
                      <span className="mt-1 block text-xs leading-5 text-inherit/80">
                        Chuyển khoản trước và xác nhận ngay để hệ thống ghi nhận đơn.
                      </span>
                    </button>
                  </div>
                  {checkoutForm.payment_method === "online" && (
                    <div className="mt-4 overflow-hidden rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50 shadow-[0_24px_45px_-32px_rgba(16,185,129,0.85)]">
                      <div className="bg-emerald-900 px-4 py-4 text-white">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-emerald-200">
                              Thanh toán online
                            </p>
                            <p className="mt-1 text-lg font-bold leading-snug">
                              Chuyển khoản và xác nhận đơn hàng ngay
                            </p>
                          </div>
                          <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-emerald-50">
                            Bảo mật
                          </span>
                        </div>
                        <div className="mt-4 grid grid-cols-2 gap-3">
                          <div className="rounded-2xl bg-white/10 px-3 py-3">
                            <p className="text-[11px] uppercase tracking-wide text-emerald-100">Số tiền</p>
                            <p className="mt-1 text-lg font-bold">{formatVND(cartTotal)}</p>
                          </div>
                          <div className="rounded-2xl bg-white/10 px-3 py-3">
                            <p className="text-[11px] uppercase tracking-wide text-emerald-100">Mã giao dịch</p>
                            <p className="mt-1 break-all text-sm font-semibold leading-5">{onlinePaymentReference}</p>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-3 p-4">
                        <div className="rounded-2xl border border-white bg-white/90 p-3 shadow-sm">
                          <div className="flex items-start gap-3">
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
                              1
                            </span>
                            <div className="min-w-0">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                Tài khoản nhận tiền
                              </p>
                              <p className="mt-1 text-base font-bold text-slate-900">Vietcombank</p>
                              <p className="text-sm text-slate-600">TOY STORE ONLINE</p>
                              <p className="mt-1 text-sm font-semibold text-slate-900">1024682026</p>
                            </div>
                          </div>
                        </div>
                        <div className="rounded-2xl border border-white bg-white/90 p-3 shadow-sm">
                          <div className="flex items-start gap-3">
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
                              2
                            </span>
                            <div className="min-w-0">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                Nội dung chuyển khoản
                              </p>
                              <p className="mt-2 break-all rounded-2xl bg-slate-100 px-3 py-2 text-sm font-bold text-slate-900">
                                {onlinePaymentReference}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="rounded-2xl border border-emerald-100 bg-emerald-100/70 px-3 py-3 text-xs leading-5 text-emerald-900">
                          <p className="font-semibold">Cách xác nhận</p>
                          <p className="mt-1">
                            Chuyển đúng số tiền, giữ nguyên nội dung ở trên, sau đó bấm nút xác nhận để hệ thống ghi nhận đơn hàng đã thanh toán.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleCheckoutSubmit}
                          disabled={cartStockIssues.length > 0}
                          className={`w-full rounded-2xl py-3 font-bold text-white transition ${
                            cartStockIssues.length > 0
                              ? "cursor-not-allowed bg-gray-400 hover:bg-gray-400"
                              : "bg-emerald-600 shadow-[0_20px_36px_-18px_rgba(16,185,129,0.85)] hover:bg-emerald-700"
                          }`}
                        >
                          Xác nhận thanh toán online
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="rounded-[2rem] bg-slate-950 p-6 text-white shadow-[0_30px_60px_-28px_rgba(15,23,42,0.9)]">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Tổng đơn hàng</p>
                  <div className="mt-5 space-y-3 text-sm text-slate-300">
                    <div className="flex items-center justify-between">
                      <span>Số lượng sản phẩm</span>
                      <span className="font-semibold text-white">
                        {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Tạm tính</span>
                      <span className="font-semibold text-white">{formatVND(cartTotal)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Phương thức</span>
                      <span className="font-semibold text-white">
                        {checkoutForm.payment_method === "online" ? "Online" : "COD"}
                      </span>
                    </div>
                  </div>
                  <div className="my-5 h-px bg-white/10"></div>
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Thanh toán</p>
                      <p className="mt-1 text-3xl font-bold text-white">{formatVND(cartTotal)}</p>
                    </div>
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200">
                      {cartItems.length} sản phẩm
                    </span>
                  </div>

                  {checkoutNotice ? (
                    <p className="mt-5 rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-100">
                      {checkoutNotice}
                    </p>
                  ) : null}

                  {checkoutForm.payment_method === "cod" ? (
                    <button
                      onClick={handleCheckoutSubmit}
                      disabled={cartStockIssues.length > 0}
                      className={`mt-5 w-full rounded-2xl py-3 font-bold text-white transition ${
                        cartStockIssues.length > 0
                          ? "cursor-not-allowed bg-gray-400 hover:bg-gray-400"
                          : "bg-blue-600 shadow-[0_20px_36px_-18px_rgba(37,99,235,0.9)] hover:bg-blue-700"
                      }`}
                    >
                      Đặt hàng COD
                    </button>
                  ) : (
                    <p className="mt-5 rounded-2xl bg-white/5 px-4 py-3 text-sm leading-6 text-slate-300">
                      Sau khi chuyển khoản, dùng nút xác nhận trong khung thanh toán online ở phía trên để hoàn tất đơn hàng.
                    </p>
                  )}
                </div>
              </aside>
            </div>
          )}
        </main>
      </div>
    );
  }

  if (view === 'login') {
    const authInputClass = "w-full rounded-[18px] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100";
    const authLabelClass = "mb-1.5 block text-xs font-bold uppercase tracking-[0.22em] text-slate-500";

    return (
      <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#fffaf4_0%,#fff3f1_56%,#fff7fc_100%)] text-slate-900">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_14%_16%,rgba(219,31,54,0.09),transparent_20%),radial-gradient(circle_at_88%_12%,rgba(245,181,31,0.14),transparent_24%),radial-gradient(circle_at_78%_78%,rgba(31,143,255,0.08),transparent_18%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#db1f36_0%,#f04f63_38%,#f5b51f_100%)]" />

        <button
          onClick={() => setView('landing')}
          className="absolute left-4 top-4 z-20 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white/95 px-4 py-2 text-sm font-semibold text-slate-700 shadow-[0_14px_28px_-22px_rgba(185,22,47,0.18)] transition hover:-translate-y-0.5 hover:text-slate-950 sm:left-6 sm:top-6"
        >
          <span>&larr;</span> Quay lại trang chủ
        </button>

        <div className="relative mx-auto flex min-h-screen max-w-2xl items-center px-4 py-20 sm:px-6 lg:px-8">
            <section className="relative w-full overflow-hidden rounded-[32px] border border-rose-100 bg-[linear-gradient(180deg,rgba(255,250,245,0.98),rgba(255,242,246,0.96))] px-5 pb-6 pt-5 shadow-[0_34px_84px_-54px_rgba(185,22,47,0.22)] sm:px-7 sm:pb-7 sm:pt-6">
              <div className="absolute inset-x-0 top-0 h-1.5 bg-[linear-gradient(90deg,#db1f36_0%,#f04f63_34%,#f5b51f_100%)]" />

              <div className="rounded-[24px] bg-white/80 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setLoginMode("login")}
                    className={`rounded-[18px] px-4 py-3 text-sm font-black transition ${loginMode === "login" ? "bg-[linear-gradient(90deg,#db1f36_0%,#f04f63_100%)] text-white shadow-[0_18px_34px_-28px_rgba(219,31,54,0.45)]" : "text-slate-500 hover:bg-rose-50 hover:text-slate-800"}`}
                  >
                    Đăng nhập
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoginMode("register")}
                    className={`rounded-[18px] px-4 py-3 text-sm font-black transition ${loginMode === "register" ? "bg-[linear-gradient(90deg,#db1f36_0%,#f04f63_100%)] text-white shadow-[0_18px_34px_-28px_rgba(219,31,54,0.45)]" : "text-slate-500 hover:bg-rose-50 hover:text-slate-800"}`}
                  >
                    Đăng ký
                  </button>
                </div>
              </div>

              <div className="mt-6">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[0.28em] text-rose-600">Toy Store Access</p>
                  <h1 className="font-display mt-2 text-3xl font-black tracking-[-0.03em] text-slate-950 sm:text-4xl">
                    {loginMode === "login" ? "Đăng nhập vào hệ thống" : "Tạo yêu cầu tài khoản mới"}
                  </h1>
                  <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600">
                    {loginMode === "login"
                      ? "Đăng nhập để tiếp tục mua sắm, quản lý đơn hàng hoặc truy cập khu điều phối của Toy Store."
                      : "Gửi thông tin đăng ký để admin duyệt và cấp quyền truy cập phù hợp."}
                  </p>
                </div>
              </div>

              <form onSubmit={handleAuthSubmit} className="mt-7 space-y-4">
                {loginMode === "register" && (
                  <div>
                    <label className={authLabelClass}>Họ và tên</label>
                    <input
                      type="text"
                      required
                      value={authForm.name}
                      onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                      className={authInputClass}
                      placeholder="Nguyễn Văn A"
                    />
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className={loginMode === "login" ? "sm:col-span-2" : ""}>
                    <label className={authLabelClass}>Tên đăng nhập</label>
                    <input
                      type="text"
                      required
                      value={authForm.username}
                      onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                      className={authInputClass}
                      placeholder="toylover01"
                    />
                  </div>
                  <div className={loginMode === "login" ? "sm:col-span-2" : ""}>
                    <label className={authLabelClass}>Mật khẩu</label>
                    <input
                      type="password"
                      required
                      value={authForm.password}
                      onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                      className={authInputClass}
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {loginMode === "register" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={authLabelClass}>Vai trò</label>
                      <select
                        className={authInputClass}
                        value={authForm.role}
                        onChange={(e) => setAuthForm({ ...authForm, role: e.target.value })}
                      >
                        <option value="customer">Khách hàng</option>
                        <option value="employee">Nhân viên</option>
                      </select>
                    </div>
                    <div>
                      <label className={authLabelClass}>Số điện thoại</label>
                      <input
                        type="text"
                        required
                        value={authForm.phone}
                        onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                        className={authInputClass}
                        placeholder="0901234567"
                      />
                    </div>
                  </div>
                )}

                {loginMode === "register" && authForm.role === "customer" && (
                  <div className="grid gap-4">
                    <div>
                      <label className={authLabelClass}>Email</label>
                      <input
                        type="email"
                        required
                        value={authForm.email}
                        onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                        className={authInputClass}
                        placeholder="ban@example.com"
                      />
                    </div>
                    <div>
                      <label className={authLabelClass}>Địa chỉ</label>
                      <input
                        type="text"
                        required
                        value={authForm.address}
                        onChange={(e) => setAuthForm({ ...authForm, address: e.target.value })}
                        className={authInputClass}
                        placeholder="Quận 1, TP.HCM"
                      />
                    </div>
                  </div>
                )}

                {loginMode === "register" && authForm.role === "employee" && (
                  <div>
                    <label className={authLabelClass}>Chức vụ mong muốn</label>
                    <input
                      type="text"
                      required
                      value={authForm.employee_role}
                      onChange={(e) => setAuthForm({ ...authForm, employee_role: e.target.value })}
                      className={authInputClass}
                      placeholder="Nhân viên bán hàng"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full rounded-[20px] bg-[linear-gradient(90deg,#db1f36_0%,#ef4444_52%,#f5b51f_100%)] px-5 py-3.5 text-sm font-black uppercase tracking-[0.2em] text-white shadow-[0_24px_46px_-30px_rgba(219,31,54,0.42)] transition hover:-translate-y-0.5"
                >
                  {loginMode === "login" ? "Đăng nhập ngay" : "Gửi yêu cầu đăng ký"}
                </button>
              </form>

              <div className="mt-5 rounded-[24px] border border-rose-100 bg-white/80 p-4 text-sm text-slate-600">
                {loginMode === "login" ? (
                  <p>
                    Chưa có tài khoản?{' '}
                    <button
                      onClick={() => {
                        setLoginMode("register");
                        setAuthForm({ id: "", username: "", password: "", role: "customer", name: "", phone: "", email: "", address: "", employee_role: "" });
                      }}
                      className="font-black text-slate-900 hover:underline"
                    >
                      Mở form đăng ký ngay
                    </button>
                  </p>
                ) : (
                  <p>
                    Đã có tài khoản?{' '}
                    <button
                      onClick={() => {
                        setLoginMode("login");
                        setAuthForm({ ...authForm, password: "" });
                      }}
                      className="font-black text-slate-900 hover:underline"
                    >
                      Quay lại đăng nhập
                    </button>
                  </p>
                )}
              </div>
            </section>
        </div>
      </div>
    );
  }

  // --- Handlers for Data Models (CRUD wrappers) ---
  const handleToySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const toyData = {
      name: toyForm.name,
      category: toyForm.category,
      main_category: toyForm.main_category,
      age_group: toyForm.age_group,
      description: toyForm.description,
      price: parseFloat(toyForm.price),
      stock: parseInt(toyForm.stock, 10),
      imageUrl: toyForm.imageUrl || "https://images.unsplash.com/photo-1596461404969-9ce20c71c738?w=400&q=60"
    };
    try {
      if (editingId) {
        await fetch(`/api/toys/${editingId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(toyData) });
      } else {
        await fetch("/api/toys", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(toyData) });
      }
      setToyForm({
        name: "",
        category: getDefaultCategory("Đồ chơi giáo dục"),
        main_category: "Đồ chơi giáo dục",
        age_group: "3–6 tuổi",
        description: "",
        price: "",
        stock: "",
        imageUrl: "",
      });
      setEditingId(null);
      fetchAllData();
    } catch (error) { console.error(error); }
  };
  const handleToyDelete = async (id: string) => { if (!confirm("Xóa sản phẩm này?")) return; await fetch(`/api/toys/${id}`, { method: "DELETE" }); fetchAllData(); };

  const handleCustomerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await fetch(`/api/customers/${editingId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(customerForm) });
      } else {
        await fetch("/api/customers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(customerForm) });
      }
      setCustomerForm({ name: "", phone: "", email: "", address: "" });
      setEditingId(null);
      fetchAllData();
    } catch (error) { console.error(error); }
  };
  const handleCustomerDelete = async (id: string) => { if (!confirm("Xóa khách hàng này?")) return; await fetch(`/api/customers/${id}`, { method: "DELETE" }); fetchAllData(); };

  const handleEmployeeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const employeeData = { ...employeeForm, salary: parseFloat(employeeForm.salary) };
    try {
      if (editingId) {
        await fetch(`/api/employees/${editingId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(employeeData) });
      } else {
        await fetch("/api/employees", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(employeeData) });
      }
      setEmployeeForm({ name: "", role: "", phone: "", salary: "" });
      setEditingId(null);
      fetchAllData();
    } catch (error) { console.error(error); }
  };
  const handleEmployeeDelete = async (id: string) => { if (!confirm("Xóa nhân viên này?")) return; await fetch(`/api/employees/${id}`, { method: "DELETE" }); fetchAllData(); };

  const handleOrderUpdate = async (orderId: string, updates: Record<string, string>) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Cập nhật đơn hàng thất bại' }));
        alert(err.error || err.message || 'Cập nhật đơn hàng thất bại');
        return;
      }
      cancelEditOrder();
      fetchAllData();
    } catch (error) {
      console.error(error);
      alert('Đã xảy ra lỗi khi cập nhật đơn hàng');
    }
  };

  const handleWarehouseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      employee_id: authForm.id,
      is_new_toy: warehouseForm.isNewToy,
      toy_id: warehouseForm.toyId ? Number(warehouseForm.toyId) : null,
      toy_name: warehouseForm.toyName,
      toy_category: warehouseForm.category,
      retail_price: Number(warehouseForm.price),
      quantity: Number(warehouseForm.quantity),
      import_price: Number(warehouseForm.importPrice),
      supplier_name: warehouseForm.supplier,
      imageUrl: warehouseForm.imgUrl
    };

    try {
      const res = await fetch('/api/warehouse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        alert("Nhập kho thành công!");
        setWarehouseForm({ isNewToy: false, toyId: "", toyName: "", category: "", price: "", quantity: "", importPrice: "", supplier: "", imgUrl: "" });
        fetchAllData();
      } else {
        const err = await res.json();
        alert(err.message || "Lỗi nhập kho");
      }
    } catch {
      alert("Đã xảy ra lỗi hệ thống");
    }
  };

  const allNavItems = [
    { id: "landing", label: "Trang chủ", icon: "🌐" },
    { id: "dashboard", label: "Giao diện chính", icon: "🏠" },
    { id: "list", label: "Danh sách tổng quan", icon: "📋" },
    { id: "view-products", label: "Xem sản phẩm", icon: "🛍️" },
    { id: "orders", label: "Đặt hàng / Đơn hàng", icon: "📦" },
    { id: "customers", label: "Quản lý khách hàng", icon: "👥" },
    { id: "products", label: "Quản lý sản phẩm", icon: "🧸" },
    { id: "warehouse", label: "Quản lý kho", icon: "🏢" },
    { id: "employees", label: "Quản lý nhân viên", icon: "👨‍💼" },
    { id: "accounts", label: "Quản lý tài khoản", icon: "🔑" },
    { id: "reports", label: "Báo cáo thống kê", icon: "📊" },
    { id: "store-info", label: "Thông tin cửa hàng", icon: "ℹ️" },
  ];

  const allowedTabsEmployee = ["landing", "dashboard", "list", "products", "warehouse", "customers", "orders", "store-info"];
  const allowedTabsCustomer = ["landing", "dashboard", "list", "view-products", "orders", "store-info"];

  let allowedTabs = allNavItems.map((item) => item.id);
  if (authForm.role === "employee") allowedTabs = allowedTabsEmployee;
  if (authForm.role === "customer") allowedTabs = allowedTabsCustomer;

  const navItems = allNavItems.filter((item) => allowedTabs.includes(item.id));
  type DashboardNavItem = (typeof allNavItems)[number];
  const compactNavLabels: Record<string, string> = {
    list: "Tổng quan",
    "view-products": "Catalog",
    orders: "Đơn hàng",
    customers: "Khách hàng",
    products: "Sản phẩm",
    warehouse: "Kho",
    employees: "Nhân viên",
    accounts: "Tài khoản",
    reports: "Báo cáo",
    "store-info": "Cửa hàng",
  };
  const getCompactNavLabel = (item: DashboardNavItem) => compactNavLabels[item.id] || item.label;
  const roleLabel = authForm.role === "customer" ? "Khách hàng" : authForm.role === "employee" ? "Nhân viên" : "Quản lý";
  const roleSubtitle =
    authForm.role === "customer"
      ? "Theo dõi sản phẩm, đơn hàng và lịch sử mua sắm trong một giao diện rõ ràng, thống nhất."
      : authForm.role === "employee"
        ? "Vận hành sản phẩm, kho và đơn hàng trong một workspace gọn, ưu tiên hiệu suất."
        : "Điều phối sản phẩm, nhân sự, tài khoản và báo cáo từ một dashboard trung tâm mạch lạc.";
  const roleBadgeClass =
    authForm.role === "customer"
      ? "border-sky-200 bg-sky-50 text-sky-700"
      : authForm.role === "employee"
        ? "border-amber-200 bg-amber-50 text-amber-700"
        : "border-rose-200 bg-rose-50 text-rose-700";
  const lowStockToys = toys.filter((toy) => Number(toy.stock) < 10);
  const pendingOrders = orders.filter((order) => order.status === "Pending");
  const activeNavLabel = (() => {
    const activeItem = navItems.find((item) => item.id === activeTab);
    return activeItem ? getCompactNavLabel(activeItem) : "Quản lý cửa hàng";
  })();
  const headerNavItems = navItems
    .filter((item) => item.id !== "landing")
    .map((item) => item)
    .filter((item): item is DashboardNavItem => Boolean(item));
  const utilityNavItems = navItems
    .filter((item) => item.id === "landing")
    .filter((item): item is DashboardNavItem => Boolean(item));
  const dashboardQuickLinks = navItems.filter((item) =>
    ["products", "orders", "warehouse", "reports", "view-products", "customers"].includes(item.id)
  ).slice(0, 3);
  const dashboardOverviewCards = [
    {
      label: "Sản phẩm đang bán",
      value: toys.length,
      note: "mã sản phẩm đang hiển thị trong catalog",
      icon: "SP",
      tone: "from-slate-900/6 via-slate-900/0 to-transparent",
      chip: "bg-slate-100 text-slate-600",
      iconClass: "bg-slate-900 text-white",
    },
    {
      label: "Khách hàng",
      value: customers.length,
      note: "hồ sơ khách có thể chăm sóc lại ngay",
      icon: "KH",
      tone: "from-sky-900/6 via-sky-900/0 to-transparent",
      chip: "bg-slate-100 text-slate-600",
      iconClass: "bg-slate-800 text-white",
    },
    {
      label: "Đơn chờ xử lý",
      value: pendingOrders.length,
      note: "đơn cần xác nhận hoặc cập nhật thanh toán",
      icon: "ĐH",
      tone: "from-amber-500/8 via-amber-500/0 to-transparent",
      chip: "bg-amber-50 text-amber-700",
      iconClass: "bg-amber-100 text-amber-700",
    },
    {
      label: "Tồn kho thấp",
      value: lowStockToys.length,
      note: "sản phẩm nên nhập thêm để tránh hụt hàng",
      icon: "TK",
      tone: "from-rose-500/8 via-rose-500/0 to-transparent",
      chip: "bg-rose-50 text-rose-700",
      iconClass: "bg-rose-100 text-rose-700",
    },
  ];
  const dashboardFocusMetric =
    authForm.role === "admin"
      ? {
          label: "Yêu cầu tài khoản chờ duyệt",
          value: accountRequests.length,
          helper: "Admin xử lý nhanh để mở luồng làm việc mới.",
        }
      : authForm.role === "employee"
        ? {
            label: "Phiếu nhập kho đã ghi nhận",
            value: warehouseReceipts.length,
            helper: "Nhân viên có thể rà lại lịch sử nhập trong ngày.",
          }
        : {
            label: "Đơn hàng của bạn",
            value: orders.length,
            helper: "Khách hàng xem lại trạng thái và lịch sử mua sắm.",
          };
  const handleDashboardNavigation = (itemId: string) => {
    setIsProfileOpen(false);
    setEditingId(null);
    if (itemId === "landing") {
      setView("landing");
      return;
    }
    setActiveTab(itemId);
  };
  const renderHeaderNavButton = (item: DashboardNavItem) => {
    const isActive = activeTab === item.id && item.id !== "landing";

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleDashboardNavigation(item.id)}
        className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold transition ${
          isActive
            ? "border border-rose-600 bg-[linear-gradient(90deg,#db1f36_0%,#f04f63_100%)] text-white shadow-[0_20px_38px_-28px_rgba(219,31,54,0.55)]"
            : "border border-transparent bg-transparent text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-slate-950"
        }`}
      >
        <span className="whitespace-nowrap">{getCompactNavLabel(item)}</span>
      </button>
    );
  };
  const renderUtilityNavButton = (item: DashboardNavItem) => {
    const isActive = activeTab === item.id && item.id !== "landing";

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleDashboardNavigation(item.id)}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition ${
          isActive
            ? "border-rose-600 bg-[linear-gradient(90deg,#db1f36_0%,#f04f63_100%)] text-white"
            : "border-amber-200 bg-amber-50/70 text-slate-700 hover:border-rose-200 hover:bg-rose-50 hover:text-slate-950"
        }`}
      >
        <span>{getCompactNavLabel(item)}</span>
      </button>
    );
  };
  const renderProfileMenu = () => (
    <div className="relative">
      {isProfileOpen && (
        <div className="absolute right-0 top-full z-40 mt-3 w-80 overflow-hidden rounded-[28px] border border-rose-100 bg-white/96 p-3 shadow-[0_36px_80px_-38px_rgba(185,22,47,0.22)] backdrop-blur">
          <div className="rounded-[22px] border border-rose-100 bg-[linear-gradient(135deg,#fff7e8,#fff1f4)] p-4">
            <p className="text-sm font-black text-slate-950">{authForm.username || "User"}</p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{roleLabel}</p>
          </div>
          <div className="mt-3 space-y-2">
            <button
              onClick={openEditProfile}
              className="flex w-full items-center justify-between rounded-[20px] bg-sky-50 px-4 py-3 text-left text-sm font-semibold text-slate-700 transition hover:bg-sky-100"
            >
              <span>Thay đổi thông tin</span>
              <span>›</span>
            </button>
            <button
              onClick={openPasswordModal}
              className="flex w-full items-center justify-between rounded-[20px] bg-amber-50/70 px-4 py-3 text-left text-sm font-semibold text-slate-700 transition hover:bg-amber-100"
            >
              <span>Đổi mật khẩu</span>
              <span>›</span>
            </button>
            <button
              onClick={handleLogout}
              className="flex w-full items-center justify-between rounded-[20px] bg-rose-50 px-4 py-3 text-left text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
            >
              <span>Đăng xuất</span>
              <span>›</span>
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsProfileOpen((prev) => !prev)}
        className={`flex items-center gap-3 rounded-full border px-2 py-2 text-left transition ${isProfileOpen ? "border-rose-200 bg-white text-slate-950" : "border-amber-200 bg-white/90 text-slate-700 hover:border-rose-200 hover:bg-white"}`}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[linear-gradient(145deg,#db1f36,#f5b51f)] text-sm font-black text-white shadow-[0_18px_34px_-26px_rgba(219,31,54,0.38)]">
          {authForm.username ? authForm.username.charAt(0).toUpperCase() : "U"}
        </div>
        <div className="hidden min-w-0 sm:block">
          <p className="max-w-[8.5rem] truncate text-sm font-semibold">{authForm.username || "User"}</p>
          <p className="text-xs text-slate-500">{roleLabel}</p>
        </div>
        <svg
          className={`mr-2 hidden h-4 w-4 text-slate-400 transition-transform sm:block ${isProfileOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7"></path>
        </svg>
      </button>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <div className="space-y-8">
            <section className="dashboard-surface overflow-hidden bg-[linear-gradient(135deg,rgba(255,244,247,0.98),rgba(255,250,239,0.94))] p-7 sm:p-8">
              <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr] xl:items-start">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.32em] text-slate-500">Bảng điều hành</p>
                  <h2 className="font-display mt-3 text-4xl font-black tracking-[-0.03em] text-slate-950 sm:text-5xl">
                    Trung tâm điều phối cho {roleLabel.toLowerCase()}
                  </h2>
                  <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600">
                    Giao diện chính được tổ chức lại theo kiểu bảng điều hành tập trung: ưu tiên thông tin vận hành, giữ nguyên toàn bộ chức năng theo role và giúp truy cập các khu quản lý nhanh hơn.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    {dashboardQuickLinks.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(item.id);
                          setEditingId(null);
                        }}
                        className="rounded-full border border-amber-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                      >
                        {getCompactNavLabel(item)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[26px] border border-rose-200 bg-[linear-gradient(135deg,#fff1f4,#fff7ef)] p-5 shadow-[0_20px_40px_-30px_rgba(219,31,54,0.22)]">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">{dashboardFocusMetric.label}</p>
                    <p className="mt-3 text-4xl font-black text-slate-950">{dashboardFocusMetric.value}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-500">{dashboardFocusMetric.helper}</p>
                  </div>
                  <div className="rounded-[26px] border border-amber-200 bg-[linear-gradient(135deg,#fff8de,#fffef6)] p-5 shadow-[0_20px_40px_-30px_rgba(245,181,31,0.2)]">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">Đơn chờ xử lý</p>
                    <p className="mt-3 text-4xl font-black text-slate-950">{pendingOrders.length}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-500">Những đơn cần xác nhận, giao hàng hoặc cập nhật thanh toán.</p>
                  </div>
                  <div className="rounded-[26px] border border-sky-200 bg-[linear-gradient(135deg,#eef7ff,#f8fdff)] p-5 shadow-[0_20px_40px_-30px_rgba(31,143,255,0.18)]">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">Tồn kho thấp</p>
                    <p className="mt-3 text-4xl font-black text-slate-950">{lowStockToys.length}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-500">Các sản phẩm nên được theo dõi để tránh hụt hàng.</p>
                  </div>
                  <div className="rounded-[26px] border border-rose-100 bg-[linear-gradient(135deg,#ffffff,#fff6f8)] p-5 shadow-[0_20px_40px_-30px_rgba(219,31,54,0.14)]">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">
                      {authForm.role === "admin" ? "Nhân sự hiện có" : authForm.role === "employee" ? "Khách hàng hiện có" : "Sản phẩm đang bán"}
                    </p>
                    <p className="mt-3 text-4xl font-black text-slate-950">
                      {authForm.role === "admin" ? employees.length : authForm.role === "employee" ? customers.length : toys.length}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      {authForm.role === "admin"
                        ? "Tổng số hồ sơ nhân viên đang có trong hệ thống."
                        : authForm.role === "employee"
                          ? "Số khách hàng có thể chăm sóc hoặc hỗ trợ lại."
                          : "Tổng số sản phẩm hiện đang mở bán trong cửa hàng."}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {dashboardOverviewCards.map((card) => (
                <article key={card.label} className="dashboard-surface relative overflow-hidden p-6">
                  <div className={`absolute inset-x-0 top-0 h-20 bg-gradient-to-br ${card.tone}`}></div>
                  <div className="relative">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">{card.label}</p>
                        <p className="mt-4 text-4xl font-black tracking-tight text-slate-950">{card.value}</p>
                      </div>
                      <span className={`flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-black ${card.iconClass}`}>{card.icon}</span>
                    </div>
                    <p className="mt-4 text-sm leading-7 text-slate-500">{card.note}</p>
                    <span className={`mt-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${card.chip}`}>{card.label}</span>
                  </div>
                </article>
              ))}
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
              <section className="dashboard-surface h-96 p-6">
                <div className="mb-6 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Doanh thu</p>
                    <h3 className="mt-2 text-2xl font-black tracking-tight text-slate-950">Biểu đồ 6 tháng gần nhất</h3>
                  </div>
                  <span className="rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    cập nhật nội bộ
                  </span>
                </div>
                <ResponsiveContainer width="100%" height="78%">
                  <BarChart data={revenueData} margin={{ top: 5, right: 24, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#dbe4f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#64748b" }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b" }} tickFormatter={(value) => `${value / 1000000}M`} />
                    <Tooltip
                      cursor={{ fill: "#eff6ff" }}
                      formatter={formatCurrencyTooltip}
                      contentStyle={{ borderRadius: "18px", border: "1px solid #dbe4f0", boxShadow: "0 24px 60px -40px rgba(15,23,42,0.28)" }}
                    />
                    <Bar dataKey="DoanhThu" fill="#1e3a8a" radius={[10, 10, 0, 0]} barSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              </section>

              <section className="space-y-6">
                <div className="dashboard-surface p-6">
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Ưu tiên trong ngày</p>
                  <h3 className="mt-2 text-2xl font-black tracking-tight text-slate-950">Các mục cần theo dõi ngay</h3>
                  <div className="mt-5 space-y-3">
                    {lowStockToys.slice(0, 4).map((toy) => (
                      <div key={toy.id} className="flex items-center justify-between gap-3 rounded-[22px] border border-slate-100 bg-slate-50/90 px-4 py-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900">{toy.name}</p>
                          <p className="text-xs text-slate-500">{toy.category}</p>
                        </div>
                        <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700">{toy.stock} cái</span>
                      </div>
                    ))}
                    {lowStockToys.length === 0 && (
                      <div className="rounded-[22px] border border-dashed border-emerald-200 bg-emerald-50 px-4 py-5 text-sm font-semibold text-emerald-700">
                        Kho đang an toàn, chưa có món nào xuống dưới ngưỡng cảnh báo.
                      </div>
                    )}
                  </div>
                </div>

                <div className="dashboard-surface p-6">
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Tóm tắt vận hành</p>
                  <h3 className="mt-2 text-2xl font-black tracking-tight text-slate-950">Nhịp xử lý hiện tại</h3>
                  <div className="mt-5 space-y-3">
                    <div className="rounded-[22px] border border-slate-100 bg-slate-50/90 px-4 py-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Đơn hàng</p>
                        <p className="text-2xl font-black text-slate-950">{orders.length}</p>
                      </div>
                    </div>
                    <div className="rounded-[22px] border border-slate-100 bg-slate-50/90 px-4 py-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Phiếu nhập kho</p>
                        <p className="text-2xl font-black text-slate-950">{warehouseReceipts.length}</p>
                      </div>
                    </div>
                    <div className="rounded-[22px] border border-slate-100 bg-slate-50/90 px-4 py-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Ghi chú</p>
                      <p className="mt-2 text-sm leading-7 text-slate-600">
                        Các chức năng quản lý theo từng tài khoản vẫn được giữ nguyên, thanh điều hướng chỉ được chuyển sang bố cục ngang để thao tác nhanh hơn.
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        );

      case "reports":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Báo Cáo & Thống Kê</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Tỉ trọng danh mục */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-[400px]">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Tỉ Trọng Doanh Số Theo Danh Mục</h3>
                <ResponsiveContainer width="100%" height="90%">
                  <PieChart>
                    <Pie data={categoryData} cx="50%" cy="50%" innerRadius={80} outerRadius={120} paddingAngle={5} dataKey="value">
                      {categoryData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(value) => `${value}%`} contentStyle={{borderRadius: '8px', border: '1px solid #E5E7EB'}} />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Tăng trưởng doanh thu (Line Chart) */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-[400px]">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Tăng Trưởng Doanh Thu (Line Trend)</h3>
                <ResponsiveContainer width="100%" height="90%">
                  <LineChart data={revenueData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="name" tick={{fill: '#6B7280'}} tickLine={false} axisLine={false} dy={10} />
                    <YAxis tick={{fill: '#6B7280'}} tickLine={false} axisLine={false} tickFormatter={(value) => `${value / 1000000}M`} />
                    <Tooltip cursor={{fill: '#F3F4F6'}} formatter={formatCurrencyTooltip} contentStyle={{borderRadius: '8px'}} />
                    <Line type="monotone" dataKey="DoanhThu" stroke="#1e3a8a" strokeWidth={4} dot={{ r: 6, fill: '#1e3a8a', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Cảnh báo tồn kho */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b border-gray-100 bg-red-50/50 flex items-center gap-2">
                  <span className="text-red-500 font-bold">⚠️</span>
                  <h3 className="font-bold text-red-800">Cảnh Báo Sắp Hết Hàng</h3>
                </div>
                <ul className="divide-y divide-gray-100 max-h-64 overflow-y-auto">
                  {toys.filter(t => t.stock < 10).map(toy => (
                    <li key={toy.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                      <div className="flex items-center gap-3">
                         <img src={toy.imageUrl} alt={toy.name} className="w-10 h-10 rounded object-cover" />
                         <div>
                           <p className="font-medium text-gray-900 line-clamp-1">{toy.name}</p>
                           <p className="text-xs text-gray-500">{toy.category}</p>
                         </div>
                      </div>
                      <span className="px-3 py-1 bg-red-100 text-red-700 font-bold text-sm rounded-full">
                        {toy.stock} cái
                      </span>
                    </li>
                  ))}
                  {toys.filter(t => t.stock < 10).length === 0 && (
                    <div className="p-8 text-center text-gray-500">Tất cả sản phẩm đều đủ số lượng tồn kho.</div>
                  )}
                </ul>
              </div>

               {/* Hiệu suất nhân viên */}
               <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b border-gray-100 bg-blue-50/50">
                  <h3 className="font-bold text-blue-800">Top Nhân Viên Bán Hàng</h3>
                </div>
                <ul className="divide-y divide-gray-100 max-h-64 overflow-y-auto">
                  {employees.filter(e => e.role.toLowerCase().includes('bán hàng')).map((e, idx) => (
                    <li key={e.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                      <div className="flex items-center gap-3">
                         <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${idx === 0 ? 'bg-amber-400' : idx === 1 ? 'bg-slate-300' : 'bg-amber-600'}`}>
                           {idx + 1}
                         </div>
                         <div>
                           <p className="font-medium text-gray-900">{e.name}</p>
                           <p className="text-xs text-gray-500">{e.phone}</p>
                         </div>
                      </div>
                      <span className="text-sm font-semibold text-gray-700">{Math.floor(Math.random() * (120 - 50) + 50)} Đơn</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        );

      case "list":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Danh sách tổng quan</h2>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 border-b border-gray-100 bg-gray-50">
                <h3 className="font-bold text-gray-700">Đồ chơi nổi bật ({toys.length})</h3>
              </div>
              <ul className="divide-y divide-gray-100 max-h-64 overflow-y-auto">
                {toys.map(toy => (
                  <li key={toy.id} className="p-4 flex items-center gap-4 hover:bg-gray-50">
                    <img src={toy.imageUrl} alt={toy.name} className="w-12 h-12 rounded object-cover" />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{toy.name}</p>
                      <p className="text-sm text-gray-500">{toy.category} - {toy.stock} Cái</p>
                    </div>
                    <span className="font-semibold text-blue-600">{formatVND(toy.price)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b border-gray-100 bg-gray-50">
                  <h3 className="font-bold text-gray-700">Khách Hàng Mới Nhất ({customers.length})</h3>
                </div>
                <ul className="divide-y divide-gray-100 max-h-64 overflow-y-auto">
                  {customers.map(c => (
                    <li key={c.id} className="p-4 hover:bg-gray-50">
                      <p className="font-medium text-gray-900">{c.name}</p>
                      <p className="text-sm text-gray-500">{c.phone} • {c.email}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b border-gray-100 bg-gray-50">
                  <h3 className="font-bold text-gray-700">Đội Ngũ Nhân Viên ({employees.length})</h3>
                </div>
                <ul className="divide-y divide-gray-100 max-h-64 overflow-y-auto">
                  {employees.map(e => (
                    <li key={e.id} className="p-4 hover:bg-gray-50 flex justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{e.name}</p>
                        <p className="text-sm text-gray-500">{e.role}</p>
                      </div>
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600 self-start">{e.phone}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        );

      case "products":
        return (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit">
              <h2 className="text-xl font-bold mb-6 text-gray-800">{editingId ? "Sửa Chữa Sản Phẩm" : "Thêm Đồ Chơi Mới"}</h2>
              <form onSubmit={handleToySubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tên Đồ Chơi</label>
                  <input type="text" required value={toyForm.name} onChange={(e) => setToyForm({ ...toyForm, name: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Danh mục chính</label>
                    <select value={toyForm.main_category} onChange={(e) => { const nextMainCategory = e.target.value; setToyForm({ ...toyForm, main_category: nextMainCategory, category: getDefaultCategory(nextMainCategory) }); }} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                      {MAIN_CATEGORY_FORM_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phân loại đồ chơi</label>
                    <select value={toyForm.category} onChange={(e) => setToyForm({ ...toyForm, category: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                      {getCategoryOptions(toyForm.main_category).map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Độ tuổi</label>
                    <select value={toyForm.age_group} onChange={(e) => setToyForm({ ...toyForm, age_group: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                      {AGE_GROUP_FORM_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Xem nhanh nhóm</label>
                    <div className="w-full rounded-lg border border-dashed border-gray-300 bg-gray-50 px-3 py-3 text-sm text-gray-600">{toyForm.main_category}</div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Chi Tiết Sản Phẩm</label>
                  <textarea value={toyForm.description} onChange={(e) => setToyForm({ ...toyForm, description: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none min-h-28 resize-none" placeholder="Thêm mô tả ngắn cho sản phẩm" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Giá Bán ($)</label>
                    <input type="number" step="0.01" required value={toyForm.price} onChange={(e) => setToyForm({ ...toyForm, price: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tồn Kho</label>
                    <input type="number" required value={toyForm.stock} onChange={(e) => setToyForm({ ...toyForm, stock: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Link Ảnh (URL)</label>
                  <input type="url" value={toyForm.imageUrl} onChange={(e) => setToyForm({ ...toyForm, imageUrl: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="https://..." />
                </div>
                <div className="pt-2 flex gap-3">
                  <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition-all shadow-md">{editingId ? "Cập Nhật" : "Thêm Mới"}</button>
                  {editingId && (
                    <button type="button" onClick={() => { setEditingId(null); setToyForm({ name: "", category: getDefaultCategory("Đồ chơi giáo dục"), main_category: "Đồ chơi giáo dục", age_group: "3–6 tuổi", description: "", price: "", stock: "", imageUrl: "" }); }} className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 rounded-lg font-semibold transition-all">Hủy</button>
                  )}
                </div>
              </form>
            </section>

            <section className="col-span-1 xl:col-span-2">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                  <h2 className="text-xl font-bold text-gray-800">Kho Hàng Sản Phẩm</h2>
                  <div className="flex items-center gap-3">
                    <select value={selectedMainCategory} onChange={(e) => setSelectedMainCategory(e.target.value)} className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500">
                      {MAIN_CATEGORY_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                    <span className="text-sm text-gray-500">Tổng: {filteredToys.length}</span>
                  </div>
                </div>
                {loading ? <div className="p-12 text-center text-gray-500">Đang tải...</div> : filteredToys.length === 0 ? <div className="p-12 text-center text-gray-500">Chưa có sản phẩm.</div> : (
                  <ul className="divide-y divide-gray-100">
                    {filteredToys.map((toy) => (
                      <li key={toy.id} className="p-6 hover:bg-gray-50 transition-colors flex items-center justify-between group">
                        <div className="flex-1 flex items-center gap-4">
                          {toy.imageUrl ? (
                            <img src={toy.imageUrl} alt={toy.name} className="w-16 h-16 object-cover rounded-lg border border-gray-200 shadow-sm" />
                          ) : (
                            <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center text-gray-400">Ảnh</div>
                          )}
                          <div>
                            <div className="flex items-center gap-3 mb-1">
                              <h3 className="font-bold text-lg text-gray-900">{toy.name}</h3>
                              <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-xs rounded-full font-medium">{toy.main_category}</span>
                              <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs rounded-full font-medium">{toy.category}</span>
                              <span className="px-2 py-0.5 bg-violet-100 text-violet-800 text-xs rounded-full font-medium">{toy.age_group}</span>
                            </div>
                            {toy.description ? (
                              <p className="text-sm text-gray-500 max-w-2xl mb-2">{toy.description}</p>
                            ) : null}
                            <div className="flex gap-4 text-sm text-gray-500">
                              <span className="text-green-600 font-medium">{formatVND(toy.price)}</span>
                              <span>•</span>
                              <span>Tồn kho: <strong>{toy.stock}</strong></span>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => setSelectedToy(toy)} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg">ℹ️</button>
                          <button onClick={() => { setToyForm({ name: toy.name, category: normalizeCategoryForMainCategory(toy.main_category, toy.category), main_category: toy.main_category, age_group: toy.age_group, description: toy.description || "", price: toy.price.toString(), stock: toy.stock.toString(), imageUrl: toy.imageUrl || "" }); setEditingId(toy.id); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">✏️</button>
                          <button onClick={() => handleToyDelete(toy.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">❌</button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </div>
        );

      case "warehouse":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <span className="text-blue-600">🏢</span> Quản Lý Giao Dịch Kho
            </h2>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8 max-w-4xl">
              <h3 className="text-xl font-bold mb-4 text-blue-600">Tạo Phiếu Nhập Mới</h3>
              <form onSubmit={handleWarehouseSubmit} className="space-y-4">
                <div className="flex bg-gray-50 p-2 rounded-lg gap-4 mb-4 border border-gray-100">
                  <label className="flex items-center gap-2 cursor-pointer p-2 flex-1 justify-center rounded bg-white shadow-sm border border-gray-100 hover:bg-gray-50">
                    <input type="radio" name="toyType" checked={!warehouseForm.isNewToy} onChange={() => setWarehouseForm({...warehouseForm, isNewToy: false, toyName: '', category: '', price: '', imgUrl: ''})} /> 
                    <span className="font-medium text-gray-700">Sản phẩm đã có trong kho</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer p-2 flex-1 justify-center rounded bg-white shadow-sm border border-gray-100 hover:bg-gray-50">
                    <input type="radio" name="toyType" checked={warehouseForm.isNewToy} onChange={() => setWarehouseForm({...warehouseForm, isNewToy: true, toyId: ''})} />
                    <span className="font-medium text-blue-700">Sản phẩm mới toanh</span>
                  </label>
                </div>

                {!warehouseForm.isNewToy ? (
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700">Chọn sản phẩm cần nhập thêm</label>
                    <select required value={warehouseForm.toyId} onChange={e => setWarehouseForm({...warehouseForm, toyId: e.target.value})} className="w-full p-3 border border-gray-200 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 outline-none">
                      <option value="">-- Chọn sản phẩm --</option>
                      {toys.map(t => <option key={t.id} value={t.id}>{t.name} (Tồn hiện tại: {t.stock})</option>)}
                    </select>
                  </div>
                ) : (
                  <div className="space-y-3 p-5 bg-blue-50 rounded-lg border border-blue-100 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                    <h4 className="font-bold text-blue-800 mb-2">Đăng ký thông tin Đồ chơi mới</h4>
                    <input required placeholder="Tên đồ chơi (Vd: Khủng long bạo chúa)" value={warehouseForm.toyName} onChange={e => setWarehouseForm({...warehouseForm, toyName: e.target.value})} className="w-full p-3 border border-gray-200 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white" />
                    <input required placeholder="Danh mục (Vd: Action Figures)" value={warehouseForm.category} onChange={e => setWarehouseForm({...warehouseForm, category: e.target.value})} className="w-full p-3 border border-gray-200 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white" />
                    <input required type="number" step="0.01" placeholder="Giá bán lẻ hệ thống niêm yết ($)" value={warehouseForm.price} onChange={e => setWarehouseForm({...warehouseForm, price: e.target.value})} className="w-full p-3 border border-gray-200 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white" />
                    <input placeholder="Link hình đại diện (không bắt buộc)" value={warehouseForm.imgUrl} onChange={e => setWarehouseForm({...warehouseForm, imgUrl: e.target.value})} className="w-full p-3 border border-gray-200 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white" />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700">Số lượng nhập</label>
                    <input required type="number" min="1" placeholder="Ví dụ: 50" value={warehouseForm.quantity} onChange={e => setWarehouseForm({...warehouseForm, quantity: e.target.value})} className="w-full p-3 border border-gray-200 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700">Giá nhập sỉ Cost (đ)</label>
                    <input required type="number" step="0.01" min="0" placeholder="Số tiền mua sỉ" value={warehouseForm.importPrice} onChange={e => setWarehouseForm({...warehouseForm, importPrice: e.target.value})} className="w-full p-3 border border-gray-200 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-700">Nguồn hàng / Nhà cung cấp</label>
                  <input required placeholder="Ví dụ: Tổng đại lý đồ chơi Q5" value={warehouseForm.supplier} onChange={e => setWarehouseForm({...warehouseForm, supplier: e.target.value})} className="w-full p-3 border border-gray-200 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>

                <div className="pt-4">
                  <button type="submit" className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:shadow-lg transition-all w-full flex items-center justify-center gap-2">
                    <span className="text-xl">📥</span> Xác Nhận Lưu Phiếu Nhập & Đẩy Lên Kho
                  </button>
                </div>
              </form>
            </div>

            <h3 className="text-xl font-bold mb-4 text-gray-800">Lịch sử Phiếu Nhập Kho</h3>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="p-4 font-semibold text-gray-600">Thời gian tạo</th>
                    <th className="p-4 font-semibold text-gray-600">Tên Sản phẩm</th>
                    <th className="p-4 font-semibold text-gray-600 text-right">Số lượng</th>
                    <th className="p-4 font-semibold text-gray-600 text-right">Giá nhập sỉ (đ)</th>
                    <th className="p-4 font-semibold text-gray-600">Nhà cung cấp</th>
                    <th className="p-4 font-semibold text-gray-600">Người xác nhận</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {warehouseReceipts.map(w => (
                    <tr key={w.id} className="hover:bg-blue-50/30 transition-colors">
                      <td className="p-4 text-sm text-gray-500">{new Date(w.created_at).toLocaleString('vi-VN')}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {w.imageUrl ? (
                            <img src={w.imageUrl} alt="" className="w-10 h-10 rounded-lg object-cover border border-gray-100 shadow-sm" />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-xl shadow-sm border border-gray-50">📦</div>
                          )}
                          <span className="font-bold text-gray-800">{w.toy_name}</span>
                        </div>
                      </td>
                      <td className="p-4 text-right font-bold text-emerald-600 text-lg">+{w.quantity}</td>
                      <td className="p-4 text-right font-medium text-gray-700">{formatVND(w.import_price)}</td>
                      <td className="p-4 text-sm text-gray-600"><span className="inline-block bg-gray-100 px-2 py-1 rounded-md text-gray-700">{w.supplier_name}</span></td>
                      <td className="p-4 text-sm"><span className="font-semibold text-indigo-700">{w.employee_name}</span></td>
                    </tr>
                  ))}
                  {warehouseReceipts.length === 0 && (
                    <tr><td colSpan={6} className="p-12 text-center text-gray-400">Chưa có phiếu nhập kho nào được ghi nhận.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );

      case "customers":
        return (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit">
              <h2 className="text-xl font-bold mb-6 text-gray-800">{editingId ? "Chỉnh sửa thông tin khách hàng" : "Thêm Khách Hàng"}</h2>
              <form onSubmit={handleCustomerSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tên Khách Hàng</label>
                  <input type="text" required value={customerForm.name} onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="VD: Nguyễn Văn A" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" required value={customerForm.email} onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="VD: a@gmail.com" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Số Điện Thoại</label>
                  <input type="tel" required value={customerForm.phone} onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="VD: 0901234567" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Địa Chỉ</label>
                  <input type="text" required value={customerForm.address} onChange={(e) => setCustomerForm({ ...customerForm, address: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Nhập địa chỉ" />
                </div>
                <div className="pt-2 flex gap-3">
                  <button type="submit" className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold transition-all shadow-md">{editingId ? "Cập Nhật" : "Thêm Mới"}</button>
                  {editingId && (
                    <button type="button" onClick={() => { setEditingId(null); setCustomerForm({ name: "", phone: "", email: "", address: "" }); }} className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 rounded-lg font-semibold transition-all">Hủy</button>
                  )}
                </div>
              </form>
            </section>

            <section className="col-span-1 xl:col-span-2">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                  <h2 className="text-xl font-bold text-gray-800">Danh Sách Khách Hàng</h2>
                  <span className="text-sm text-gray-500">Tổng: {customers.length}</span>
                </div>
                {loading ? <div className="p-12 text-center text-gray-500">Đang tải...</div> : customers.length === 0 ? <div className="p-12 text-center text-gray-500">Chưa có khách hàng nào.</div> : (
                  <ul className="divide-y divide-gray-100">
                    {customers.map((c) => (
                      <li key={c.id} className="p-6 hover:bg-gray-50 transition-colors flex items-center justify-between group">
                        <div className="flex-1">
                          <h3 className="font-bold text-lg text-gray-900">{c.name}</h3>
                          <div className="text-sm text-gray-500 space-x-3 mt-1">
                            <span>📞 {c.phone}</span>
                            <span>✉️ {c.email}</span>
                            <span>📍 {c.address}</span>
                          </div>
                        </div>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => { setCustomerForm({ name: c.name, phone: c.phone, email: c.email, address: c.address }); setEditingId(c.id); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">✏️</button>
                          <button onClick={() => handleCustomerDelete(c.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">❌</button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </div>
        );

      case "employees":
        return (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit">
              <h2 className="text-xl font-bold mb-6 text-gray-800">{editingId ? "Sửa Nhân Viên" : "Thêm Nhân Viên"}</h2>
              <form onSubmit={handleEmployeeSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tên Nhân Viên</label>
                  <input type="text" required value={employeeForm.name} onChange={(e) => setEmployeeForm({ ...employeeForm, name: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Vai Trò / Chức vụ</label>
                  <input type="text" required value={employeeForm.role} onChange={(e) => setEmployeeForm({ ...employeeForm, role: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Số Điện Thoại</label>
                  <input type="tel" required value={employeeForm.phone} onChange={(e) => setEmployeeForm({ ...employeeForm, phone: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Lương (VNĐ)</label>
                  <input type="number" required value={employeeForm.salary} onChange={(e) => setEmployeeForm({ ...employeeForm, salary: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div className="pt-2 flex gap-3">
                  <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition-all shadow-md">{editingId ? "Cập Nhật" : "Thêm Mới"}</button>
                  {editingId && (
                    <button type="button" onClick={() => { setEditingId(null); setEmployeeForm({ name: "", role: "", phone: "", salary: "" }); }} className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 rounded-lg font-semibold transition-all">Hủy</button>
                  )}
                </div>
              </form>
            </section>

            <section className="col-span-1 xl:col-span-2">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                  <h2 className="text-xl font-bold text-gray-800">Danh Sách Nhân Viên</h2>
                  <span className="text-sm text-gray-500">Tổng: {employees.length}</span>
                </div>
                {loading ? <div className="p-12 text-center text-gray-500">Đang tải...</div> : employees.length === 0 ? <div className="p-12 text-center text-gray-500">Chưa có dữ liệu.</div> : (
                  <ul className="divide-y divide-gray-100">
                    {employees.map((e) => (
                      <li key={e.id} className="p-6 hover:bg-gray-50 transition-colors flex items-center justify-between group">
                        <div className="flex-1">
                          <h3 className="font-bold text-lg text-gray-900">{e.name}</h3>
                          <div className="text-sm text-gray-500 space-x-3 mt-1">
                            <span className="px-2 py-0.5 bg-yellow-100 text-yellow-800 text-xs rounded-full font-medium">{e.role}</span>
                            <span>📞 {e.phone}</span>
                            <span className="text-green-600 font-medium">💰 Lương: {e.salary.toLocaleString()}đ</span>
                          </div>
                        </div>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => { setEmployeeForm({ name: e.name, role: e.role, phone: e.phone, salary: e.salary.toString() }); setEditingId(e.id); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">✏️</button>
                          <button onClick={() => handleEmployeeDelete(e.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">❌</button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </div>
        );

      
      case "view-products":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Sản Phẩm Đang Bán</h2>
            <div className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Danh mục chính</label>
                <select value={selectedMainCategory} onChange={(e) => setSelectedMainCategory(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500">
                  {MAIN_CATEGORY_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Độ tuổi</label>
                <select value={selectedAgeGroup} onChange={(e) => setSelectedAgeGroup(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500">
                  {AGE_GROUP_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Sắp xếp</label>
                <select value={selectedPriceSort} onChange={(e) => setSelectedPriceSort(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500">
                  {PRICE_SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredToys.map(toy => (
                <div key={toy.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col hover:shadow-md transition-shadow">
                  {toy.imageUrl ? (
                    <img src={toy.imageUrl} alt={toy.name} className="h-48 w-full object-cover rounded-lg mb-4" />
                  ) : (
                    <div className="h-48 w-full bg-gray-100 rounded-lg mb-4 flex items-center justify-center text-gray-400">Không có ảnh</div>
                  )}
                  <h3 className="font-bold text-lg text-gray-900 line-clamp-2 leading-snug mb-1">{toy.name}</h3>
                  <div className="mb-3 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-amber-50 px-2.5 py-1 font-medium text-amber-700">{toy.main_category}</span>
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 font-medium text-blue-700">{toy.category}</span>
                    <span className="rounded-full bg-violet-50 px-2.5 py-1 font-medium text-violet-700">{toy.age_group}</span>
                    <span className={`rounded-full px-2.5 py-1 font-medium ${toy.stock > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                      {toy.stock > 0 ? `Còn ${toy.stock} sản phẩm` : 'Hết hàng'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mb-2">Giá bán lẻ và tình trạng tồn kho được cập nhật theo dữ liệu mới nhất.</p>
                  {toy.description ? (
                    <p className="text-sm text-gray-500 mb-4 line-clamp-3">{toy.description}</p>
                  ) : null}
                  <div className="mb-4 rounded-lg bg-gray-50 p-3 text-sm text-gray-600 space-y-1">
                    <p>Mã sản phẩm: <span className="font-semibold text-gray-800">#{getToyDisplayCode(toy.id)}</span></p>
                    <p>Đơn giá: <span className="font-semibold text-blue-600">{formatVND(toy.price)}</span></p>
                    <p>Tình trạng: <span className="font-semibold text-gray-800">{toy.stock > 0 ? 'Sẵn sàng giao' : 'Tạm hết hàng'}</span></p>
                  </div>
                  <button
                    onClick={() => setSelectedToy(toy)}
                    className="mb-3 w-full rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                  >
                    Xem chi tiết
                  </button>
                  <div className="mt-auto flex items-center justify-between">
                    <span className="text-xl font-bold text-blue-600">{formatVND(toy.price)}</span>
                     <button 
                       onClick={async () => {
                          if(confirm(`Xác nhận đặt mua ${toy.name}?`)) {
                             const ok = await submitOrders([{ toyId: toy.id, quantity: 1, price: Number(toy.price) }]);
                             if(ok) { alert(checkoutForm.payment_method === 'online' ? 'Thanh toán online thành công!' : 'Đặt hàng thành công!'); fetchAllData(); }
                          }
                       }}
                       className={`px-4 py-2 ${toy.stock > 0 ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-400 cursor-not-allowed'} text-white font-medium rounded-lg transition-colors`}
                       disabled={toy.stock <= 0}
                     >
                       {toy.stock > 0 ? 'Mua Ngay' : 'Hết hàng'}
                     </button>
                    </div>
                    {toy.stock <= 0 ? (
                      <p className="mt-3 text-xs font-semibold text-red-600">
                        Thông báo: sản phẩm này hiện không còn số lượng để đặt mua.
                      </p>
                    ) : null}
                 </div>
              ))}
              {filteredToys.length === 0 && (
                <div className="col-span-full rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-slate-500">
                  Không có sản phẩm phù hợp với bộ lọc hiện tại.
                </div>
              )}
            </div>
          </div>
        );

      case "orders":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">
               {authForm.role === 'customer' ? 'Lịch Sử & Thông Tin Đặt Hàng' : 'Quản Lý Đơn Hàng'}
            </h2>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
               <ul className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
                  {orders.map(o => {
                    const missingPaymentFields = getOrderMissingPaymentFields(o);
                    const canCancelOrderForMissingPaymentInfo =
                      authForm.role !== 'customer' && o.status === 'Pending' && missingPaymentFields.length > 0;
                    const canCompleteOrder =
                      authForm.role !== 'customer' && o.status === 'Pending' && missingPaymentFields.length === 0;
                    const paymentMethodText =
                      o.payment_method === 'cod' || o.payment_method === 'online'
                        ? getPaymentMethodLabel(o.payment_method)
                        : 'Chưa chọn phương thức thanh toán';

                    return (
                    <li key={o.id} className="p-6 hover:bg-gray-50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <div>
                            <h3 className="font-bold text-gray-900 text-lg">Đơn hàng #{o.id}</h3>
                            <p className="text-sm text-gray-500 mt-1">Tổng mặt hàng: {o.item_count} • Tổng số lượng: {o.total_quantity} • Ngày đặt: {new Date(o.created_at).toLocaleDateString('vi-VN')}</p>
                            {authForm.role !== 'customer' && <p className="text-sm text-gray-600 font-medium mt-1">Khách hàng: <span className="text-gray-900">{o.customer_name}</span></p>}
                          </div>
                          <div className="mt-4 space-y-3">
                            {o.items.map((item) => (
                              <div key={item.id} className="flex items-start gap-4 rounded-xl border border-gray-100 bg-white p-3">
                                {item.imageUrl && <img src={item.imageUrl} alt={item.toy_name} className="w-16 h-16 object-cover rounded shadow-sm border" />}
                                <div className="min-w-0">
                                  <h4 className="font-semibold text-gray-900">{item.toy_name}</h4>
                                  <p className="text-sm text-gray-500 mt-1">Danh mục: {item.toy_category} • Đơn giá: {formatVND(item.unit_price)} • Số lượng: {item.quantity}</p>
                                  {item.toy_description ? (
                                    <p className="text-sm text-gray-500 mt-1">{item.toy_description}</p>
                                  ) : null}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${getOrderStatusClasses(o.status)}`}>{getOrderStatusLabel(o.status)}</span>
                          {authForm.role !== 'customer' ? (
                            <select
                              value={o.payment_status}
                              onChange={(e) => handleOrderUpdate(o.id, { payment_status: e.target.value })}
                              className={`px-3 py-1 rounded-full text-xs font-bold border-0 cursor-pointer outline-none transition-all ${
                                o.payment_status === 'Paid'
                                  ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                  : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                              }`}
                            >
                              <option value="Unpaid">Chưa thanh toán</option>
                              <option value="Paid">Đã thanh toán</option>
                            </select>
                          ) : (
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${o.payment_status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>
                              {getPaymentStatusLabel(o.payment_status)}
                            </span>
                          )}
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700">
                            {paymentMethodText}
                          </span>
                          <p className="font-bold text-blue-600 text-lg">{formatVND(o.total_price)}</p>
                          {o.status === 'Pending' && (
                             <button onClick={() => startEditOrder(o)} className="text-xs bg-slate-100 text-slate-700 px-3 py-1.5 rounded hover:bg-slate-200 mt-2 shadow-sm">Cập nhật thông tin</button>
                          )}
                          
                          {canCompleteOrder && (
                             <button onClick={async () => {
                                 if (confirm('Xác nhận hoàn thành giao đơn hàng này?')) {
                                     await handleOrderUpdate(o.id, {status: 'Completed'});
                                 }
                             }} className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700 mt-2 shadow-sm">Đánh dấu Hoàn thành</button>
                          )}
                        </div>
                      </div>
                      <div className="grid gap-2 rounded-xl bg-gray-50 p-4 text-sm text-gray-700 md:grid-cols-2">
                        <p><span className="font-semibold">Người nhận:</span> {o.recipient_name}</p>
                        <p><span className="font-semibold">Số điện thoại:</span> {o.recipient_phone}</p>
                        <p><span className="font-semibold">Thanh toán:</span> {getPaymentMethodLabel(o.payment_method)}</p>
                        <p><span className="font-semibold">Trạng thái thanh toán:</span> {getPaymentStatusLabel(o.payment_status)}</p>
                        <p className="md:col-span-2"><span className="font-semibold">Địa chỉ:</span> {o.shipping_address}</p>
                        <p className="md:col-span-2"><span className="font-semibold">Ghi chú:</span> {o.note || "Không có"}</p>
                      </div>
                      {o.status === 'Pending' && missingPaymentFields.length > 0 && (
                        <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                          <p className="font-semibold">Đơn hàng đang thiếu thông tin thanh toán bắt buộc</p>
                          <p className="mt-1">Các trường đang thiếu: {missingPaymentFields.join(', ')}. Trường ghi chú không bắt buộc.</p>
                          {canCancelOrderForMissingPaymentInfo && (
                            <button
                              onClick={async () => {
                                if (confirm(`Hủy đơn hàng #${o.id}? Đơn này đang thiếu: ${missingPaymentFields.join(', ')}. Trường ghi chú không bắt buộc.`)) {
                                  await handleOrderUpdate(o.id, { status: 'Cancelled' });
                                }
                              }}
                              className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                            >
                              Hủy đơn thiếu thông tin
                            </button>
                          )}
                        </div>
                      )}
                      {editingOrderId === o.id && o.status === 'Pending' && (
                        <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-4">
                          <div className="grid gap-3 md:grid-cols-2">
                            <input value={orderForm.recipient_name} onChange={(e) => setOrderForm({ ...orderForm, recipient_name: e.target.value })} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Người nhận" />
                            <input value={orderForm.recipient_phone} onChange={(e) => setOrderForm({ ...orderForm, recipient_phone: e.target.value })} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Số điện thoại" />
                            <textarea value={orderForm.shipping_address} onChange={(e) => setOrderForm({ ...orderForm, shipping_address: e.target.value })} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 min-h-24 resize-none md:col-span-2" placeholder="Địa chỉ giao hàng" />
                            <textarea value={orderForm.note} onChange={(e) => setOrderForm({ ...orderForm, note: e.target.value })} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 min-h-24 resize-none md:col-span-2" placeholder="Ghi chú đơn hàng" />
                            <div className="md:col-span-2 flex items-center gap-3">
                              <label className="text-sm font-semibold text-gray-700">Trạng thái thanh toán:</label>
                              <select
                                value={orderForm.payment_status}
                                onChange={(e) => setOrderForm({ ...orderForm, payment_status: e.target.value as 'Paid' | 'Unpaid' })}
                                className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white font-medium"
                              >
                                <option value="Unpaid">Chưa thanh toán</option>
                                <option value="Paid">Đã thanh toán</option>
                              </select>
                            </div>
                          </div>
                          <div className="mt-3 flex gap-3">
                            <button onClick={() => handleOrderUpdate(o.id, orderForm)} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Lưu cập nhật</button>
                            <button onClick={cancelEditOrder} className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100">Hủy</button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                  })}
                  {orders.length === 0 && <li className="p-8 text-center text-gray-500 font-medium">Chưa có đơn hàng nào</li>}
               </ul>
            </div>
          </div>
        );

      case "accounts":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Quản Lý Tài Khoản</h2>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 border-b border-gray-100 bg-amber-50">
                <h3 className="font-bold text-gray-800">Yêu Cầu Đăng Ký Chờ Duyệt ({accountRequests.length})</h3>
              </div>
              <ul className="divide-y divide-gray-100">
                {accountRequests.map((request) => (
                  <li key={request.id} className="p-6 flex items-center justify-between gap-4 hover:bg-gray-50">
                    <div>
                      <h3 className="font-bold text-lg text-gray-900">{request.name}</h3>
                      <p className="text-sm text-gray-500">
                        Loại: {request.type === 'customer' ? 'Khách hàng' : 'Nhân viên'} • Username: <strong>{request.username}</strong> • SĐT: {request.phone}
                      </p>
                      {request.type === 'customer' ? (
                        <p className="text-sm text-gray-500">Email: {request.email} • Địa chỉ: {request.address}</p>
                      ) : (
                        <p className="text-sm text-gray-500">Chức vụ mong muốn: {request.employee_role || 'Nhân viên'}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={async () => {
                          const res = await fetch('/api/account-requests', {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ id: request.id, action: 'approve' })
                          });
                          const data = await res.json();
                          if (!res.ok) {
                            alert(data.error || data.message || 'Duyệt yêu cầu thất bại');
                            return;
                          }
                          alert(data.message || 'Duyệt thành công');
                          fetchAllData();
                        }}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition shadow-sm text-sm"
                      >
                        Duyệt
                      </button>
                      <button
                        onClick={async () => {
                          if (!confirm('Từ chối yêu cầu đăng ký này?')) return;
                          const res = await fetch('/api/account-requests', {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ id: request.id, action: 'reject' })
                          });
                          const data = await res.json();
                          if (!res.ok) {
                            alert(data.error || data.message || 'Từ chối yêu cầu thất bại');
                            return;
                          }
                          alert(data.message || 'Đã từ chối yêu cầu');
                          fetchAllData();
                        }}
                        className="bg-red-50 text-red-600 px-4 py-2 rounded-lg font-medium hover:bg-red-100 transition shadow-sm text-sm border border-red-100"
                      >
                        Từ chối
                      </button>
                    </div>
                  </li>
                ))}
                {accountRequests.length === 0 && <li className="p-6 text-sm text-gray-500">Không có yêu cầu đăng ký nào đang chờ duyệt.</li>}
              </ul>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
               <ul className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
                 {accounts.map((acc) => (
                   <li key={`${acc.type}-${acc.id}`} className="p-6 hover:bg-gray-50 flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-lg text-gray-900">{acc.name}</h3>
                        <p className="text-sm text-gray-500">Loại: {acc.role} • Tên đăng nhập: <strong className={acc.username ? "text-blue-600" : "text-gray-400"}>{acc.username || "Chưa có"}</strong></p>
                      </div>
                      <div className="flex gap-2">
                        {!acc.username && (
                          <button onClick={() => {
                            const newUsername = prompt("Nhập tên đăng nhập mới:");
                            if (newUsername === null || newUsername.trim() === "") return;
                            const newPassword = prompt("Nhập mật khẩu mới:");
                            if (newPassword === null || newPassword.trim() === "") return;
                            fetch('/api/accounts', {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ id: acc.id, type: acc.type, username: newUsername, password: newPassword })
                            }).then(r => r.json()).then(data => { if (data.message === 'Success') { alert('Cấp tài khoản thành công!'); fetchAllData(); } else { alert('Lưu không thành công: ' + data.error); } });
                          }} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition shadow-sm text-sm">
                            Cấp TK
                          </button>
                        )}
                        {acc.username && (
                          <button onClick={() => {
                            if (confirm("Thu hồi quyền đăng nhập của tài khoản này?")) {
                              fetch(`/api/accounts?id=${acc.id}&type=${acc.type}`, { method: 'DELETE' }).then(() => fetchAllData());
                           }
                         }} className="bg-red-50 text-red-600 px-4 py-2 rounded-lg font-medium hover:bg-red-100 transition shadow-sm text-sm border border-red-100">
                           Thu Hồi
                         </button>
                       )}
                     </div>
                   </li>
                 ))}
               </ul>
            </div>
          </div>
        );

      case "store-info":
        return (
          <div className="space-y-6">
            <section className="dashboard-surface max-w-4xl p-8">
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-sky-700">Store profile</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950">Thông tin cửa hàng</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
                Các thông tin nhận diện và liên hệ chính được gom lại theo cùng ngôn ngữ hiển thị với landing page để toàn bộ hệ thống giữ một cảm giác thương hiệu thống nhất.
              </p>
              <div className="mt-8 grid gap-4 md:grid-cols-2">
                {STORE_PROFILE_FIELDS.map((item) => (
                  <div key={item.label} className={`rounded-[24px] border border-slate-200 bg-slate-50/90 p-5 ${item.spanClass}`}>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">{item.label}</p>
                    {('href' in item && item.href) ? (
                      <a href={'href' in item ? (item.href as string) : undefined} className={`mt-2 block text-lg font-bold transition hover:opacity-80 ${item.accentClass}`}>
                        {item.value}
                      </a>
                    ) : (
                      <p className={`mt-2 text-lg font-bold ${item.accentClass}`}>{item.value}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>
        );

      default: return null;
    }
  };

  return (
    <div className="arcade-dashboard min-h-screen text-slate-900 font-sans">
      <main className="relative mx-auto flex min-h-screen w-full max-w-[1700px] flex-1 flex-col px-4 pb-8 pt-4 sm:px-6 lg:px-8">
        <header className="dashboard-topbar sticky top-4 z-30 px-5 py-5 sm:px-6 lg:px-7">
          <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#db1f36_0%,#f04f63_38%,#f5b51f_100%)]" />
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[22px] bg-[linear-gradient(145deg,#db1f36,#f5b51f)] text-base font-black text-white shadow-[0_18px_40px_-28px_rgba(219,31,54,0.34)]">
                  TS
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-[11px] font-black uppercase tracking-[0.32em] text-rose-600">Toy Store Workspace</p>
                    <span className={`rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] ${roleBadgeClass}`}>
                      {roleLabel}
                    </span>
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-700">
                      {activeNavLabel}
                    </span>
                  </div>
                  <h2 className="font-display mt-3 text-3xl font-black tracking-[-0.03em] text-slate-950 sm:text-4xl">
                    Bảng điều hành trung tâm.
                  </h2>
                  <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">{roleSubtitle}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 xl:justify-end">
                <div className="rounded-full border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-slate-700">
                  {pendingOrders.length} đơn chờ xử lý
                </div>
                <div className="rounded-full border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-slate-700">
                  {lowStockToys.length} mã cần nhập
                </div>
                {utilityNavItems.map((item) => renderUtilityNavButton(item))}
                {renderProfileMenu()}
              </div>
            </div>

            <div className="rounded-[24px] border border-rose-100 bg-[linear-gradient(180deg,rgba(255,251,246,0.96),rgba(255,244,247,0.92))] p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.82)]">
              <div className="flex gap-2 overflow-x-auto pb-1">
                {headerNavItems.map((item) => renderHeaderNavButton(item))}
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 pt-6 sm:pt-8">
          {renderContent()}
        </div>
      </main>
      {passwordModal}
    </div>
  );
}


