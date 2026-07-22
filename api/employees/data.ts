export interface Employee {
  id: string;
  name: string;
  role: string;
  phone: string;
  salary: number;
}

export const employees: Employee[] = [
  { id: '1', name: 'Phạm Thị Duyên', role: 'Quản lý kho', phone: '0934567890', salary: 15000000 },
  { id: '2', name: 'Hoàng Văn Em', role: 'Nhân viên bán hàng', phone: '0945678901', salary: 8000000 },
  { id: '3', name: 'Lý Quốc Bảo', role: 'Nhân viên bán hàng', phone: '0981234567', salary: 8500000 },
  { id: '4', name: 'Trương Mỹ Linh', role: 'Kế toán', phone: '0979876543', salary: 12000000 },
  { id: '5', name: 'Bùi Anh Tuấn', role: 'Marketing', phone: '0912341234', salary: 14000000 },
];
