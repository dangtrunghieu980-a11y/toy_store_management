# Test API bang Postman

## 1. Khoi dong server

Trong thu muc project:

```powershell
npm run dev -- --port 3001
```

Collection mac dinh su dung:

```text
http://localhost:3001
```

## 2. Import collection

Trong Postman:

1. Chon **Import**.
2. Chon file `docs/Toy Store Management.postman_collection.json`.
3. Mo collection **Toy Store Management API**.
4. Chay request `Auth/Login admin` de kiem tra ket noi.

Tai khoan mau:

```text
admin / admin
khachhang1 / pass123
quanly_duyen / admin123
```

## 3. Thu tu test de xuat

Chay tung request trong folder theo thu tu tu tren xuong:

```text
Customers CRUD
Employees CRUD
Toys CRUD
Orders
Warehouse
Accounts
Account requests
```

Sau khi tao customer, employee, toy, order hoac account request, collection tu dong luu ID vao collection variable de request tiep theo su dung.

## 4. Luu y

- Khong nen chay toan bo collection bang Runner neu khong muon ghi du lieu test vao database.
- `POST /api/orders` kiem tra lai `total_price` theo gia san pham trong database. Mau hien tai dung toy ID `1`, gia `29.99`, so luong `2`, tong tien `59.98`.
- Dia chi giao hang cua order phai thuoc Viet Nam, vi du `Quan 1, TP.HCM`.
- Request xoa co the bi MySQL chan neu ban xoa ban ghi dang duoc tham chieu boi don hang hoac phieu nhap kho.
- Request doi mat khau mau giu nguyen mat khau cu de khong anh huong cac lan dang nhap sau.
