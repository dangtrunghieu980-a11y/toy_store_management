export interface Toy {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  imageUrl: string;
}

export const toys: Toy[] = [
  { id: '1', name: 'Robot Action Figure X1', category: 'Action Figures', price: 29.99, stock: 50, imageUrl: 'https://tse1.mm.bing.net/th/id/OIP.MebR6Z4H-zrowtkpzIty1QHaIt?rs=1&pid=ImgDetMain&o=7&rm=3' },
  { id: '2', name: 'Lego Castle Set Pro', category: 'Building Blocks', price: 89.99, stock: 15, imageUrl: 'https://tse2.mm.bing.net/th/id/OIP.HsADRl-WyD7xNZ8PzFha9AAAAA?rs=1&pid=ImgDetMain&o=7&rm=3' },
  { id: '3', name: 'Gấu Bông Khổng Lồ', category: 'Plush Toys', price: 19.99, stock: 100, imageUrl: 'https://tse4.mm.bing.net/th/id/OIP.V0bAe70hb5Rxyfyn5cD4egHaG_?rs=1&pid=ImgDetMain&o=7&rm=3' },
  { id: '4', name: 'Xe Đua F1 Điều Khiển Từ Xa', category: 'Electronics', price: 45.0, stock: 3, imageUrl: 'https://tse1.mm.bing.net/th/id/OIP.TTqxXCkOQVLFb7wkvQUxIQHaHa?rs=1&pid=ImgDetMain&o=7&rm=3' },
  { id: '5', name: 'Xếp Hình 1000 Mảnh Cảnh Đồng Quê', category: 'Puzzles', price: 15.5, stock: 25, imageUrl: 'https://cf.shopee.vn/file/9b43306548e518c544262fb0216c1ad0' },
  { id: '6', name: 'Bộ Cờ Vua Gỗ Cao Cấp', category: 'Board Games', price: 55.0, stock: 12, imageUrl: 'https://down-vn.img.susercontent.com/file/vn-11134208-7qukw-li6tjf11bbgy70' },
  { id: '7', name: 'Búp Bê Công Chúa Tóc Mây', category: 'Dolls', price: 25.0, stock: 40, imageUrl: 'https://i.ytimg.com/vi/Xan6ieB9Kpo/maxresdefault.jpg' },
  { id: '8', name: 'Máy Bay Trực Thăng Mini', category: 'Electronics', price: 65.0, stock: 8, imageUrl: 'https://down-vn.img.susercontent.com/file/vn-11134207-7ras8-m2w5iwfaq6eoc0' },
  { id: '9', name: 'Rubik 3x3 Tốc Độ Cao', category: 'Puzzles', price: 8.5, stock: 150, imageUrl: 'https://tse3.mm.bing.net/th/id/OIP.XEv3Ba4qU-Ss3lk4emH14wHaHa?rs=1&pid=ImgDetMain&o=7&rm=3' },
  { id: '10', name: 'Súng Phun Nước Nerf', category: 'Outdoor', price: 22.0, stock: 5, imageUrl: 'https://tse2.mm.bing.net/th/id/OIP.NtOSzTJ9NLJGIhNl42szxAAAAA?rs=1&pid=ImgDetMain&o=7&rm=3' },
  { id: '30', name: 'Bộ lắp ráp safari 150 chi tiết', category: 'Lego', price: 26.8, stock: 31, imageUrl: '/toys/products/bo-lap-rap-safari-150-chi-tiet.svg' },
  { id: '31', name: 'Bộ nghề nghiệp cứu hỏa nhí', category: 'Bộ nghề nghiệp', price: 21.5, stock: 27, imageUrl: '/toys/products/bo-nghe-nghiep-cuu-hoa-nhi.svg' },
  { id: '32', name: 'Vòng ném mục tiêu sân vườn', category: 'Đồ chơi ngoài trời', price: 16.9, stock: 44, imageUrl: '/toys/products/vong-nem-muc-tieu-san-vuon.svg' },
];
