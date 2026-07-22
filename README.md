# Toy Store Management

Project đã được bổ sung backend dùng **Next.js Route Handlers + MySQL (XAMPP)**.

## 1. Cài package

```bash
npm install
```

## 2. Tạo file môi trường

Sao chép `.env.example` thành `.env.local`.

```bash
cp .env.example .env.local
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

## 3. Tạo database trong XAMPP

- Mở `http://localhost/phpmyadmin`
- Import file `database/toy_store.sql`
- Hoặc chạy toàn bộ SQL trong file đó

## 4. Chạy project

```bash
npm run dev
```

## 5. API đã có

- `GET /api/customers`
- `POST /api/customers`
- `GET /api/customers/:id`
- `PUT /api/customers/:id`
- `DELETE /api/customers/:id`
- `GET /api/employees`
- `POST /api/employees`
- `GET /api/employees/:id`
- `PUT /api/employees/:id`
- `DELETE /api/employees/:id`
- `GET /api/toys`
- `POST /api/toys`
- `GET /api/toys/:id`
- `PUT /api/toys/:id`
- `DELETE /api/toys/:id`

## 6. Lưu ý cấu trúc

Project gốc đang để `page.tsx`, `layout.tsx`, `globals.css` ở thư mục root. Để Next.js chạy đúng với App Router, mình đã thêm bản sao vào thư mục `app/` và tạo backend trong `app/api/`.
