/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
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
  price: number;
  stock: number;
  imageUrl: string;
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
const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"];

function formatCurrencyTooltip(value: number | string | ReadonlyArray<string | number> | undefined) {
  const normalizedValue = Array.isArray(value) ? value[0] : value;
  const amount = typeof normalizedValue === 'number' ? normalizedValue : Number(normalizedValue ?? 0);
  return [`${amount.toLocaleString()} đ`, 'Doanh thu'] as [string, string];
}

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginMode, setLoginMode] = useState<"login" | "register">("login");
  const [authForm, setAuthForm] = useState({ username: "", password: "", role: "admin" });

  const [activeTab, setActiveTab] = useState("dashboard");
  
  // Data States
  const [toys, setToys] = useState<Toy[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  // Form States
  const [toyForm, setToyForm] = useState({ name: "", category: "", price: "", stock: "", imageUrl: "" });
  const [customerForm, setCustomerForm] = useState({ name: "", phone: "", email: "", address: "" });
  const [employeeForm, setEmployeeForm] = useState({ name: "", role: "", phone: "", salary: "" });

  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchAllData();
  }, [isAuthenticated]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [resToys, resCus, resEmp] = await Promise.all([
        fetch("/api/toys"),
        fetch("/api/customers"),
        fetch("/api/employees")
      ]);
      setToys(await resToys.json());
      setCustomers(await resCus.json());
      setEmployees(await resEmp.json());
    } catch (error) {
      console.error("Lỗi tải dữ liệu", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authForm.username && authForm.password) {
      setIsAuthenticated(true);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-blue-600 mb-2">
              <span className="text-amber-400">❖</span> Toy Store
            </h1>
            <p className="text-gray-500">
              {loginMode === "login" ? "Đăng nhập vào hệ thống quản lý" : "Đăng ký tài khoản mới"}
            </p>
          </div>
          
          <form onSubmit={handleAuthSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tên đăng nhập</label>
              <input type="text" required value={authForm.username} onChange={(e) => setAuthForm({...authForm, username: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="admin" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu</label>
              <input type="password" required value={authForm.password} onChange={(e) => setAuthForm({...authForm, password: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="••••••••" />
            </div>
            {loginMode === "register" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Vai trò</label>
                <select className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={authForm.role} onChange={(e) => setAuthForm({...authForm, role: e.target.value})}>
                  <option value="admin">Quản trị viên (Admin)</option>
                  <option value="customer">Khách hàng</option>
                  <option value="employee">Nhân viên</option>
                </select>
              </div>
            )}
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-all shadow-md">
              {loginMode === "login" ? "Đăng Nhập" : "Đăng Ký"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600">
             {loginMode === "login" ? (
               <p>Chưa có tài khoản? <button onClick={() => setLoginMode("register")} className="text-blue-600 font-semibold hover:underline">Đăng ký ngay</button></p>
             ) : (
               <p>Đã có tài khoản? <button onClick={() => setLoginMode("login")} className="text-blue-600 font-semibold hover:underline">Đăng nhập</button></p>
             )}
          </div>
        </div>
      </div>
    );
  }

  // --- Handlers for Data Models (CRUD wrappers) ---
  const handleToySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const toyData = {
      name: toyForm.name, category: toyForm.category, price: parseFloat(toyForm.price), stock: parseInt(toyForm.stock, 10),
      imageUrl: toyForm.imageUrl || "https://images.unsplash.com/photo-1596461404969-9ce20c71c738?w=400&q=60"
    };
    try {
      if (editingId) {
        await fetch(`/api/toys/${editingId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(toyData) });
      } else {
        await fetch("/api/toys", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(toyData) });
      }
      setToyForm({ name: "", category: "", price: "", stock: "", imageUrl: "" });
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

  const navItems = [
    { id: "dashboard", label: "Giao diện chính", icon: "🏠" },
    { id: "list", label: "Danh sách tổng quan", icon: "📋" },
    { id: "customers", label: "Quản lý khách hàng", icon: "👥" },
    { id: "products", label: "Quản lý sản phẩm", icon: "🧸" },
    { id: "employees", label: "Quản lý nhân viên", icon: "👨‍💼" },
    { id: "reports", label: "Báo cáo thống kê", icon: "📊" },
    { id: "store-info", label: "Thông tin cửa hàng", icon: "ℹ️" },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Giao diện chính</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="text-gray-500 font-medium mb-1">Tổng Số Đồ Chơi</h3>
                  <p className="text-3xl font-bold text-blue-600">{toys.length}</p>
                </div>
                <div className="p-4 bg-blue-50 text-blue-600 rounded-full text-2xl">🧸</div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="text-gray-500 font-medium mb-1">Tổng Khách Hàng</h3>
                  <p className="text-3xl font-bold text-green-600">{customers.length}</p>
                </div>
                <div className="p-4 bg-green-50 text-green-600 rounded-full text-2xl">👥</div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="text-gray-500 font-medium mb-1">Nhân Sự</h3>
                  <p className="text-3xl font-bold text-purple-600">{employees.length}</p>
                </div>
                <div className="p-4 bg-purple-50 text-purple-600 rounded-full text-2xl">👨‍💼</div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-96">
              <h3 className="text-lg font-bold text-gray-800 mb-6">Biểu Đồ Doanh Thu 6 Tháng Gần Nhất</h3>
              <ResponsiveContainer width="100%" height="85%">
                <BarChart data={revenueData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} tickFormatter={(value) => `${value / 1000000}M`} />
                  <Tooltip 
                    cursor={{fill: '#F3F4F6'}} 
                    formatter={formatCurrencyTooltip}
                    contentStyle={{borderRadius: '8px', border: '1px solid #E5E7EB', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}}
                  />
                  <Bar dataKey="DoanhThu" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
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
                    <Line type="monotone" dataKey="DoanhThu" stroke="#10B981" strokeWidth={4} dot={{ r: 6, fill: '#10B981', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 8 }} />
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
                    <span className="font-semibold text-blue-600">${toy.price.toFixed(2)}</span>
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
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Danh Mục</label>
                  <input type="text" required value={toyForm.category} onChange={(e) => setToyForm({ ...toyForm, category: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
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
                    <button type="button" onClick={() => { setEditingId(null); setToyForm({ name: "", category: "", price: "", stock: "", imageUrl: "" }); }} className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 rounded-lg font-semibold transition-all">Hủy</button>
                  )}
                </div>
              </form>
            </section>

            <section className="col-span-1 xl:col-span-2">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                  <h2 className="text-xl font-bold text-gray-800">Kho Hàng Sản Phẩm</h2>
                  <span className="text-sm text-gray-500">Tổng: {toys.length}</span>
                </div>
                {loading ? <div className="p-12 text-center text-gray-500">Đang tải...</div> : toys.length === 0 ? <div className="p-12 text-center text-gray-500">Chưa có sản phẩm.</div> : (
                  <ul className="divide-y divide-gray-100">
                    {toys.map((toy) => (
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
                              <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs rounded-full font-medium">{toy.category}</span>
                            </div>
                            <div className="flex gap-4 text-sm text-gray-500">
                              <span className="text-green-600 font-medium">${toy.price.toFixed(2)}</span>
                              <span>•</span>
                              <span>Tồn kho: <strong>{toy.stock}</strong></span>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => { setToyForm({ name: toy.name, category: toy.category, price: toy.price.toString(), stock: toy.stock.toString(), imageUrl: toy.imageUrl || "" }); setEditingId(toy.id); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">✏️</button>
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

      case "customers":
        return (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit">
              <h2 className="text-xl font-bold mb-6 text-gray-800">{editingId ? "Sửa File Khách" : "Thêm Khách Hàng"}</h2>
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

      
      case "store-info": return <div><h2 className="text-2xl font-bold text-gray-800 mb-6">Thông tin Cửa hàng</h2><div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 max-w-2xl"><div className="space-y-4"><div className="flex border-b border-gray-100 pb-4"><span className="w-48 font-semibold text-gray-700">Tên Cửa hàng:</span><span className="text-gray-600">Thế Giới Đồ Chơi (Toy Store)</span></div><div className="flex border-b border-gray-100 pb-4"><span className="w-48 font-semibold text-gray-700">Địa chỉ:</span><span className="text-gray-600">123 Đường Điện Biên Phủ, Quận 1, TP. Hồ Chí Minh</span></div><div className="flex border-b border-gray-100 pb-4"><span className="w-48 font-semibold text-gray-700">Số Điện thoại:</span><span className="text-gray-600">0909 123 456</span></div><div className="flex pb-2"><span className="w-48 font-semibold text-gray-700">Email:</span><span className="text-blue-600">lienhe@toystore.vn</span></div></div></div></div>;

      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex text-gray-900 font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 text-white min-h-screen flex flex-col shadow-xl">
        <div className="p-6">
          <h1 className="text-2xl font-bold tracking-tight text-white mb-1 flex items-center gap-2">
            <span className="text-amber-400">❖</span> Admin
          </h1>
          <p className="text-xs text-slate-400">Trình quản lý cửa hàng</p>
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); setEditingId(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === item.id
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 mt-auto">
          <div className="bg-slate-800 rounded-lg p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold shadow-md">
                {authForm.username ? authForm.username.charAt(0).toUpperCase() : "U"}
              </div>
              <div>
                <p className="text-sm font-medium text-white truncate w-24">{authForm.username || "User"}</p>
                <p className="text-xs text-slate-400 capitalize">{authForm.role}</p>
              </div>
            </div>
            <button 
              onClick={() => setIsAuthenticated(false)}
              className="text-red-400 hover:text-red-300 p-2"
              title="Đăng xuất"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Header */}
        <header className="bg-white px-8 py-5 shadow-sm border-b border-gray-100 flex justify-between items-center z-10">
          <h2 className="text-xl font-semibold text-gray-800">
            {navItems.find(item => item.id === activeTab)?.label || "Quản lý Cửa Hàng"}
          </h2>
          <div className="flex items-center gap-4 text-sm font-medium text-gray-500">
            {new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </header>

        {/* Content View */}
        <div className="flex-1 overflow-auto p-8">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
