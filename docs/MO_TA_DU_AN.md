# MO TA CHI TIET DU AN TOY STORE MANAGEMENT

## 1. Tong quan

**Toy Store Management** la he thong quan ly cua hang do choi, ho tro ban hang, quan ly kho, san pham, khach hang, nhan vien va tai khoan nguoi dung tren cung mot nen tang. Du an cung cap giao dien mua sam cho khach hang va trang quan tri rieng cho nhan vien, quan ly cua hang.

Cong nghe su dung:

- Frontend: Next.js, React, TypeScript, Tailwind CSS.
- Backend: Next.js Route Handlers REST API.
- Co so du lieu: MySQL.
- Ket noi co so du lieu: thu vien `mysql2`.
- Kiem thu API: Postman.

## 2. Vai tro nguoi dung

He thong co ba nhom tai khoan:

| Vai tro | Quyen su dung chinh |
| --- | --- |
| Admin | Quan ly toan bo san pham, kho, don hang, khach hang, nhan vien, tai khoan, yeu cau dang ky va bao cao. |
| Nhan vien | Theo doi tong quan, quan ly san pham, kho, khach hang va don hang. |
| Khach hang | Xem san pham, them vao gio hang, dat hang, theo doi lich su mua sam va cap nhat ho so ca nhan. |

## 3. Chuc nang chinh

### 3.1. Trang chu va danh muc san pham

Khach hang co the xem cac san pham do choi dang kinh doanh, hinh anh, gia ban, do tuoi phu hop, danh muc va so luong ton kho. San pham duoc phan loai theo nhom nhu do choi giao duc, lap rap, mo hinh, van dong, nhap vai va thu nhoi bong.

Giao dien ho tro loc theo danh muc chinh, do tuoi va sap xep theo gia.

### 3.2. Gio hang va dat hang

Khach hang co the:

- Them nhieu san pham vao gio hang.
- Dieu chinh so luong mua.
- Nhap ten nguoi nhan, so dien thoai, dia chi giao hang va ghi chu.
- Chon thanh toan khi nhan hang (`cod`) hoac thanh toan truc tuyen (`online`).
- Xem lich su va trang thai don hang.

Khi tao don, backend kiem tra lai san pham, ton kho va tong tien. Dia chi nhan hang phai thuoc pham vi Viet Nam. Tong tien duoc tinh lai theo gia trong co so du lieu de dam bao tinh chinh xac.

### 3.3. Quan ly don hang

Don hang co ba trang thai:

- `Pending`: dang cho xu ly.
- `Completed`: da hoan thanh.
- `Cancelled`: da huy.

Nhan vien hoac admin co the cap nhat thong tin giao hang va trang thai don. Khi don bi huy, so luong san pham duoc hoan lai vao kho.

### 3.4. Quan ly san pham

Admin va nhan vien co the them, sua, xoa va xem danh sach do choi. Moi san pham luu cac thong tin:

- Ten san pham.
- Danh muc chinh va danh muc phu.
- Nhom tuoi.
- Mo ta.
- Gia ban.
- So luong ton kho.
- Duong dan hinh anh.

### 3.5. Quan ly kho

He thong luu lich su nhap kho theo tung phieu. Nguoi dung co the nhap them so luong cho san pham hien co hoac tao san pham moi trong luc nhap kho.

Moi phieu nhap luu:

- Nhan vien thuc hien.
- San pham.
- So luong nhap.
- Gia nhap.
- Nha cung cap.
- Thoi gian nhap.

Sau khi luu phieu, ton kho cua san pham duoc tu dong tang.

### 3.6. Quan ly khach hang va nhan vien

Admin co the thuc hien CRUD doi voi khach hang va nhan vien:

- Them moi.
- Xem danh sach va chi tiet.
- Cap nhat thong tin.
- Xoa du lieu khi khong con rang buoc nghiep vu.

Thong tin nhan vien bao gom ho ten, chuc vu, so dien thoai va muc luong.

### 3.7. Tai khoan va dang ky

Nguoi dung co the dang nhap bang tai khoan admin, nhan vien hoac khach hang. He thong ho tro doi mat khau.

Khi dang ky tai khoan moi, yeu cau duoc dua vao danh sach cho duyet. Admin co the:

- Duyet yeu cau de tao tai khoan chinh thuc.
- Tu choi yeu cau.
- Cap, sua hoac thu hoi thong tin dang nhap cua khach hang va nhan vien.

## 4. Thiet ke co so du lieu

Co so du lieu MySQL co ten `toy_store`, su dung bo ky tu `utf8mb4`. File khoi tao nam tai `database/toy_store.sql`.

He thong gom 8 bang:

| Bang | Muc dich |
| --- | --- |
| `customers` | Luu thong tin va tai khoan khach hang. |
| `employees` | Luu thong tin va tai khoan nhan vien. |
| `admins` | Luu tai khoan quan tri vien. |
| `account_requests` | Luu yeu cau dang ky dang cho xet duyet. |
| `toys` | Luu danh muc san pham do choi va ton kho. |
| `orders` | Luu thong tin chung cua don hang. |
| `order_items` | Luu tung san pham thuoc mot don hang. |
| `warehouse_receipts` | Luu phieu nhap kho. |

## 5. Quan he giua cac bang

```text
customers 1 --- n orders
orders    1 --- n order_items
toys      1 --- n order_items
employees 1 --- n warehouse_receipts
toys      1 --- n warehouse_receipts
```

- Mot khach hang co the tao nhieu don hang.
- Mot don hang co the chua nhieu san pham.
- Mot san pham co the xuat hien trong nhieu don hang.
- Mot nhan vien co the lap nhieu phieu nhap kho.
- Mot san pham co the duoc nhap kho nhieu lan.

## 6. Trigger SQL

Co so du lieu su dung cac trigger de tu dong xu ly nghiep vu:

| Trigger | Chuc nang |
| --- | --- |
| `trg_orders_before_insert_set_payment_status` | Thiet lap trang thai thanh toan khi tao don. |
| `trg_orders_before_update_set_payment_status` | Cap nhat trang thai thanh toan khi phuong thuc thanh toan thay doi. |
| `trg_order_items_before_insert_validate_price` | Kiem tra san pham, ton kho va tu tinh thanh tien. |
| `trg_order_items_after_insert_reduce_stock` | Tru ton kho sau khi them san pham vao don. |
| `trg_orders_after_update_cancelled_restore_stock` | Hoan kho khi huy don hang. |
| `trg_warehouse_receipts_before_insert_validate` | Kiem tra du lieu phieu nhap kho. |
| `trg_warehouse_receipts_after_insert_increase_stock` | Tang ton kho sau khi nhap hang. |
| `trg_account_requests_after_update_approve_account` | Tao tai khoan chinh thuc sau khi admin duyet dang ky. |

## 7. API chinh

| Nhom API | Chuc nang |
| --- | --- |
| `/api/auth/login` | Dang nhap. |
| `/api/auth/password` | Doi mat khau. |
| `/api/customers` | CRUD khach hang. |
| `/api/employees` | CRUD nhan vien. |
| `/api/toys` | CRUD san pham. |
| `/api/orders` | Tao va xem don hang. |
| `/api/orders/:id` | Cap nhat trang thai, thong tin giao hang. |
| `/api/warehouse` | Xem va tao phieu nhap kho. |
| `/api/accounts` | Quan ly tai khoan khach hang, nhan vien. |
| `/api/account-requests` | Dang ky, duyet hoac tu choi tai khoan. |

## 8. Du lieu mau

File SQL cung cap san du lieu de trinh bay va kiem thu:

- 1 tai khoan admin.
- 7 khach hang.
- 5 nhan vien.
- 5 yeu cau dang ky.
- 32 san pham do choi.
- 3 don hang mau.
- 8 chi tiet don hang.
- 8 phieu nhap kho.

Tai khoan thu nghiem:

```text
Admin:      admin / admin
Khach hang: khachhang1 / pass123
Nhan vien:  quanly_duyen / admin123
```

## 9. Ket luan

Toy Store Management mo phong day du quy trinh van hanh co ban cua cua hang do choi: trung bay san pham, dat hang, theo doi ton kho, nhap hang, quan ly nhan su va xet duyet tai khoan. Du an ket hop kiem tra nghiep vu tai backend voi trigger MySQL de du lieu ton kho, thanh toan va don hang duoc cap nhat nhat quan.

Luu y khi trien khai thuc te: mat khau hien dang luu truc tiep trong co so du lieu de phuc vu demo. Phien ban production can ma hoa mat khau bang `bcrypt` hoac `argon2`, dong thoi bo sung session hoac JWT va kiem tra phan quyen tai backend.
