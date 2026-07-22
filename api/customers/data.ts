export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
}

export const customers: Customer[] = [
  { id: '1', name: 'Nguyễn Văn A', phone: '0901234567', email: 'vana@gmail.com', address: 'Quận 1, TP.HCM' },
  { id: '2', name: 'Trần Thị B', phone: '0912345678', email: 'thib@gmail.com', address: 'Quận 3, TP.HCM' },
  { id: '3', name: 'Lê Văn C', phone: '0923456789', email: 'vanc@gmail.com', address: 'Bình Thạnh, TP.HCM' },
  { id: '4', name: 'Đỗ Tiến D', phone: '0934567890', email: 'tiend@gmail.com', address: 'Quận 5, TP.HCM' },
  { id: '5', name: 'Phạm Hồng E', phone: '0945678901', email: 'honge@gmail.com', address: 'Tân Bình, TP.HCM' },
  { id: '6', name: 'Vũ Minh F', phone: '0956789012', email: 'minhf@gmail.com', address: 'Thủ Đức, TP.HCM' },
  { id: '7', name: 'Hoàng Quốc G', phone: '0967890123', email: 'quocg@gmail.com', address: 'Gò Vấp, TP.HCM' }
];
