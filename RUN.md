# Run Project

## 3 Bước Chạy Nhanh

### Bước 1
Mở terminal:
```powershell
cd c:\Users\HP\Downloads\toy_store_management_backend\toy_store_management
```

### Bước 2
Chạy MySQL và import database:
```powershell
mysql -u root -p < database\toy_store.sql
```

### Bước 3
Chạy server:
```powershell
npm install
npm run dev -- --port 3001
```

Mở trình duyệt:
```text
http://localhost:3001
```

## 1. Mở terminal
Dùng `PowerShell` hoặc `CMD`.

## 2. Vào thư mục project
```powershell
cd c:\Users\HP\Downloads\toy_store_management_backend\toy_store_management
```

## 3. Cài package
```powershell
npm install
```

## 4. Chạy MySQL
Đảm bảo MySQL đang chạy.

## 5. Import database
Mở MySQL và chạy file:

[`database/toy_store.sql`](/c:/Users/HP/Downloads/toy_store_management_backend/toy_store_management/database/toy_store.sql)

Hoặc dùng lệnh:
```powershell
mysql -u root -p < database\toy_store.sql
```

Nếu máy bạn không có mật khẩu `root`, bỏ `-p` hoặc chỉnh lại theo máy của bạn.

## 6. Kiểm tra file môi trường
File:

[`/.env.local`](/c:/Users/HP/Downloads/toy_store_management_backend/toy_store_management/.env.local)

Giá trị hiện tại:
```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=toy_store
```

Nếu MySQL của bạn khác thì sửa lại.

## 7. Chạy server
```powershell
npm run dev
```

Nếu lỗi cổng bận:
```powershell
npm run dev -- --port 3001
```

## 8. Nếu bị kẹt server cũ
```powershell
Get-Process node | Stop-Process -Force
Remove-Item -LiteralPath .next\dev\lock -Force -ErrorAction SilentlyContinue
npm run dev -- --port 3001
```

## 9. Mở trình duyệt
- `http://localhost:3000`
- hoặc `http://localhost:3001`

## 10. Tài khoản test
Admin:
- `admin / admin`

Customer:
- `khachhang1 / pass123`

Employee:
- `quanly_duyen / admin123`
