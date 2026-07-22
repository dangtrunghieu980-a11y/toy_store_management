DROP DATABASE IF EXISTS toy_store;
CREATE DATABASE toy_store CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE toy_store;
SET NAMES utf8mb4;

CREATE TABLE customers (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  address VARCHAR(255) NOT NULL,
  username VARCHAR(50) UNIQUE,
  password VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE employees (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  role VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  salary DECIMAL(12,2) NOT NULL DEFAULT 0,
  username VARCHAR(50) UNIQUE,
  password VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE admins (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL DEFAULT 'Admin',
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO admins (name, username, password) VALUES
('Admin', 'admin', 'admin');

CREATE TABLE account_requests (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  type ENUM('customer', 'employee') NOT NULL,
  name VARCHAR(100) NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(120) NULL,
  address VARCHAR(255) NULL,
  employee_role VARCHAR(100) NULL,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO account_requests (
  type,
  name,
  username,
  password,
  phone,
  email,
  address,
  employee_role,
  status
) VALUES
('customer', 'Nguyễn Thảo My', 'thaomy_cho_duyet', '123456', '0908881111', 'thaomy@gmail.com', 'Quận 7, TP.HCM', NULL, 'pending'),
('customer', 'Trần Gia Hân', 'giahan_moi', '123456', '0911223344', 'giahan@gmail.com', 'Thủ Đức, TP.HCM', NULL, 'pending'),
('employee', 'Phạm Quốc Minh', 'phamquocminh_uv', '123456', '0988776655', NULL, NULL, 'Nhân viên bán hàng', 'pending'),
('employee', 'Lê Hoàng Nam', 'lehoangnam_kho', '123456', '0977554433', NULL, NULL, 'Nhân viên kho', 'pending'),
('customer', 'Võ Thanh Trúc', 'vo_thanh_truc', '123456', '0933445566', 'thanhtruc@gmail.com', 'Biên Hòa, Đồng Nai', NULL, 'rejected');

CREATE TABLE toys (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(100) NOT NULL,
  main_category VARCHAR(100) NOT NULL,
  age_group VARCHAR(20) NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(12,2) NOT NULL DEFAULT 0,
  stock INT NOT NULL DEFAULT 0,
  imageUrl TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO customers (name, phone, email, address, username, password) VALUES
('Nguyễn Văn A', '0901234567', 'vana@gmail.com', 'Quận 1, TP.HCM', 'khachhang1', 'pass123'),
('Trần Thị B', '0912345678', 'thib@gmail.com', 'Quận 3, TP.HCM', 'khachhang2', 'pass123'),
('Lê Văn C', '0923456789', 'vanc@gmail.com', 'Bình Thạnh, TP.HCM', 'khachhang3', 'pass123'),
('Đỗ Tiến D', '0934567890', 'tiend@gmail.com', 'Quận 5, TP.HCM', 'khachhang4', 'pass123'),
('Phạm Hồng E', '0945678901', 'honge@gmail.com', 'Tân Bình, TP.HCM', 'khachhang5', 'pass123'),
('Vũ Minh F', '0956789012', 'minhf@gmail.com', 'Thủ Đức, TP.HCM', 'khachhang6', 'pass123'),
('Hoàng Quốc G', '0967890123', 'quocg@gmail.com', 'Gò Vấp, TP.HCM', 'khachhang7', 'pass123');

INSERT INTO employees (name, role, phone, salary, username, password) VALUES
('Phạm Thị Duyên', 'Quản lý kho', '0934567890', 15000000, 'quanly_duyen', 'admin123'),
('Hoàng Văn Em', 'Nhân viên bán hàng', '0945678901', 8000000, 'nhanvien_em', 'nv123'),
('Lý Quốc Bảo', 'Nhân viên bán hàng', '0981234567', 8500000, 'nhanvien_bao', 'nv123'),
('Trương Mỹ Linh', 'Kế toán', '0979876543', 12000000, 'ketoan_linh', 'kt123'),
('Bùi Anh Tuấn', 'Marketing', '0912341234', 14000000, 'marketing_tuan', 'mk123');

INSERT INTO toys (id, name, category, main_category, age_group, description, price, stock, imageUrl) VALUES
(1, 'Robot Action Figure X1', 'Robot mô hình', 'Đồ chơi mô hình', '3–6 tuổi', 'Mô hình robot với các khớp cử động linh hoạt, tông màu nổi bật và thiết kế chắc tay, phù hợp cho bé sưu tầm hoặc tạo các màn nhập vai hành động.', 29.99, 50, '/toys/products/robot-action-figure-x1.png'),
(2, 'Lego Castle Set Pro', 'Lego', 'Đồ chơi lắp ráp', '3–6 tuổi', 'Bộ lắp ráp lâu đài gồm nhiều khối ghép và phụ kiện, giúp bé xây dựng không gian cổ tích, rèn khả năng quan sát và tư duy sắp xếp chi tiết.', 89.99, 15, '/toys/products/lego-castle-set-pro.png'),
(3, 'Gấu Bông Khổng Lồ', 'Gấu bông', 'Thú nhồi bông', '3–6 tuổi', 'Gấu bông kích thước lớn với chất liệu mềm mịn, ôm êm và đường may chắc chắn, thích hợp làm quà tặng, trang trí phòng ngủ hoặc bạn đồng hành khi đi ngủ.', 19.99, 100, '/toys/products/gau-bong-khong-lo.png'),
(4, 'Xe Đua F1 Điều Khiển Từ Xa', 'Mô hình ô tô, máy bay', 'Đồ chơi mô hình', '3–6 tuổi', 'Xe đua điều khiển từ xa kiểu dáng F1 thể thao, phản hồi lái nhạy và thân xe bền nhẹ, mang lại trải nghiệm đua xe vui nhộn trong nhà lẫn ngoài sân.', 45.00, 40, '/toys/products/xe-dua-f1-dieu-khien.png'),
(5, 'Xếp Hình 1000 Mảnh Cảnh Đồng Quê', 'Xếp hình gỗ', 'Đồ chơi lắp ráp', '3–6 tuổi', 'Sản phẩm được mô phỏng theo phong cảnh thực tế', 15.50, 24, '/toys/products/xep-hinh-1000-manh.png'),
(6, 'Bộ Cờ Vua Gỗ Cao Cấp', 'Bộ học khoa học cơ bản', 'Đồ chơi giáo dục', '3–6 tuổi', 'Hỗ trợ trẻ em phát triển tư duy', 55.00, 10, '/toys/products/bo-co-vua-go.png'),
(7, 'Búp Bê Công Chúa Tóc Mây', 'Nhân vật hoạt hình', 'Đồ chơi nhập vai', '3–6 tuổi', 'Búp bê công chúa với mái tóc dài mềm, trang phục nổi bật và phụ kiện đi kèm, khuyến khích bé sáng tạo câu chuyện và chơi nhập vai nhẹ nhàng.', 25.00, 40, '/toys/products/bup-be-cong-chua.png'),
(8, 'Máy Bay Trực Thăng Mini', 'Mô hình ô tô, máy bay', 'Đồ chơi mô hình', '3–6 tuổi', 'Đồ chơi hiện đại cho các bé', 65.00, 8, '/toys/products/may-bay-truc-thang-mini.png'),
(9, 'Rubik 3x3 Tốc Độ Cao', 'Xếp hình gỗ', 'Đồ chơi lắp ráp', '3–6 tuổi', 'Sản phẩm hỗ trợ phát triển trí thông minh cho trẻ em', 8.50, 135, '/toys/products/rubik-3x3-toc-do-cao.png'),
(10, 'Súng Phun Nước Nerf', 'Đồ chơi ngoài trời', 'Đồ chơi vận động', '3–6 tuổi', 'Súng nước phù hợp cho trẻ em vui chơi ngày hè', 22.00, 100, '/toys/products/sung-phun-nuoc-nerf.png'),
(11, 'Khủng Long Nhảy Múa', 'Robot mô hình', 'Đồ chơi mô hình', '3–6 tuổi', 'Một trong những sản phẩm mới trên thị trường', 35.50, 115, '/toys/products/khung-long-nhay-mua.png'),
(12, 'Bảng chữ cái nam châm song ngữ', 'Bảng chữ cái, bảng số', 'Đồ chơi giáo dục', '3–6 tuổi', 'Bộ chữ nam châm giúp bé nhận diện chữ cái, ghép từ đơn giản và làm quen tiếng Việt, tiếng Anh mỗi ngày.', 12.50, 45, '/toys/products/bang-chu-cai-nam-cham.png'),
(13, 'Bộ số đếm gỗ Montessori', 'Đồ chơi Montessori', 'Đồ chơi giáo dục', '0–3 tuổi', 'Thẻ số và que tính bằng gỗ bo tròn an toàn, hỗ trợ làm quen số lượng, màu sắc và phối hợp tay mắt.', 14.90, 38, '/toys/products/bo-so-dem-montessori.png'),
(14, 'Kính hiển vi mini cho bé', 'Bộ học khoa học cơ bản', 'Đồ chơi giáo dục', '6–12 tuổi', 'Bộ quan sát khoa học nhập môn với nhiều tiêu bản cơ bản, khơi gợi tò mò và kỹ năng quan sát.', 28.00, 20, '/toys/products/kinh-hien-vi-mini.png'),
(15, 'Mô hình xe cứu hỏa hợp kim', 'Mô hình ô tô, máy bay', 'Đồ chơi mô hình', '3–6 tuổi', 'Xe cứu hỏa tỉ lệ nhỏ, thân hợp kim chắc chắn, bánh lăn mượt và nhiều chi tiết mô phỏng thực tế.', 16.00, 52, '/toys/products/mo-hinh-xe-cuu-hoa.png'),
(16, 'Mô hình khủng long T-Rex', 'Nhân vật hoạt hình', 'Đồ chơi mô hình', '6–12 tuổi', 'Mô hình khủng long sơn thủ công với tư thế sống động, phù hợp cho trưng bày và nhập vai phiêu lưu.', 19.75, 27, '/toys/products/mo-hinh-khung-long-trex.png'),
(17, 'Mô hình Gundam Entry Grade', 'Robot mô hình', 'Đồ chơi mô hình', '12+ tuổi', 'Mẫu robot dễ lắp không cần keo, chi tiết sắc nét và phù hợp cho người mới bắt đầu chơi mô hình.', 24.50, 18, '/toys/products/mo-hinh-gundam-entry-grade.png'),
(18, 'Bộ xếp hình thành phố 120 chi tiết', 'Lego', 'Đồ chơi lắp ráp', '3–6 tuổi', 'Các khối lắp ráp màu sắc lớn, dễ cầm nắm, giúp bé rèn khả năng phối màu và xây dựng công trình cơ bản.', 22.00, 34, '/toys/products/bo-xep-hinh-thanh-pho.png'),
(19, 'Bộ kỹ thuật bánh răng STEM', 'Bộ lắp ráp kỹ thuật', 'Đồ chơi lắp ráp', '6–12 tuổi', 'Bộ chi tiết bánh răng và trục nối giúp bé hiểu nguyên lý truyền động khi tự lắp các mô hình chuyển động.', 31.20, 26, '/toys/products/bo-ky-thuat-banh-rang-stem.png'),
(20, 'Bộ lắp ráp chiến hạm 3D', 'Lắp ráp robot', 'Đồ chơi lắp ráp', '12+ tuổi', 'Bộ lắp ráp nhiều chi tiết nhỏ dành cho người thích thử thách, phù hợp để rèn kiên nhẫn và tập trung.', 42.90, 14, '/toys/products/bo-lap-rap-chien-ham-3d.png'),
(21, 'Bóng ném mềm sắc màu', 'Bóng đá, bóng rổ', 'Đồ chơi vận động', '0–3 tuổi', 'Bộ bóng mềm nhiều màu, nhẹ và êm, phù hợp cho các trò ném bắt an toàn trong nhà.', 9.80, 60, '/toys/products/bong-nem-mem-sac-mau.png'),
(22, 'Bộ bowling mini cho bé', 'Bóng đá, bóng rổ', 'Đồ chơi vận động', '3–6 tuổi', 'Trò chơi bowling mini giúp bé luyện thăng bằng, định hướng mục tiêu và vận động toàn thân.', 18.60, 33, '/toys/products/bo-bowling-mini.png'),
(23, 'Xe scooter gấp gọn trẻ em', 'Xe đạp, xe scooter', 'Đồ chơi vận động', '6–12 tuổi', 'Xe scooter khung chắc chắn, bánh phát sáng nhẹ và tay lái điều chỉnh theo chiều cao của bé.', 57.00, 11, '/toys/products/xe-scooter-gap-gon.png'),
(24, 'Bộ bác sĩ gia đình', 'Bộ bác sĩ', 'Đồ chơi nhập vai', '3–6 tuổi', 'Bộ dụng cụ bác sĩ mô phỏng gồm ống nghe, nhiệt kế và hộp thuốc để bé tập chăm sóc người thân.', 17.40, 41, '/toys/products/bo-bac-si-gia-dinh.png'),
(25, 'Quầy bán kem mini', 'Bộ bán hàng', 'Đồ chơi nhập vai', '3–6 tuổi', 'Set quầy kem với nhiều món topping giả lập, khuyến khích giao tiếp, chia vai và sáng tạo câu chuyện.', 23.30, 29, '/toys/products/quay-ban-kem-mini.png'),
(26, 'Bộ nhà bếp gỗ cao cấp', 'Bộ nấu ăn', 'Đồ chơi nhập vai', '6–12 tuổi', 'Không gian bếp mini bằng gỗ với bếp nấu, nồi chảo và phụ kiện thực phẩm giúp bé chơi lâu và nhập vai sâu hơn.', 48.50, 16, '/toys/products/bo-nha-bep-go.png'),
(27, 'Gấu bông ôm ngủ caramel', 'Gấu bông', 'Thú nhồi bông', '0–3 tuổi', 'Gấu bông chất liệu nhung mịn, ôm êm tay, phù hợp làm bạn ngủ và quà tặng sinh nhật cho bé nhỏ.', 15.20, 55, '/toys/products/gau-bong-om-ngu-caramel.png'),
(28, 'Thỏ bông tai dài pastel', 'Thú bông hoạt hình', 'Thú nhồi bông', '3–6 tuổi', 'Thỏ bông màu pastel nhẹ nhàng, phù hợp trang trí góc học tập và làm bạn đồng hành khi đi ngủ.', 13.80, 47, '/toys/products/tho-bong-tai-dai.png'),
(29, 'Capybara bông phiên bản lớn', 'Gối ôm thú', 'Thú nhồi bông', '12+ tuổi', 'Thú nhồi bông capybara kích thước lớn, đường may chắc chắn, hợp gu trang trí phòng và tặng bạn bè.', 27.90, 19, '/toys/products/capybara-bong-phien-ban-lon.png');

INSERT INTO toys (id, name, category, main_category, age_group, description, price, stock, imageUrl) VALUES
(30, 'Bộ lắp ráp safari 150 chi tiết', 'Lego', 'Đồ chơi lắp ráp', '6–12 tuổi', 'Bộ khối ghép chủ đề safari với nhiều màu sắc nổi bật, giúp bé rèn tư duy không gian và sắp xếp các mô hình muông thú sáng tạo.', 26.80, 31, '/toys/products/bo-lap-rap-safari-150-chi-tiet.svg'),
(31, 'Bộ nghề nghiệp cứu hỏa nhí', 'Bộ nghề nghiệp', 'Đồ chơi nhập vai', '3–6 tuổi', 'Bộ đồ chơi cứu hỏa gồm mũ, bộ đàm, bình xịt mô phỏng và thẻ nhiệm vụ, khuyến khích bé giao tiếp, phản xạ nhanh và chơi theo nhóm.', 21.50, 27, '/toys/products/bo-nghe-nghiep-cuu-hoa-nhi.svg'),
(32, 'Vòng ném mục tiêu sân vườn', 'Đồ chơi ngoài trời', 'Đồ chơi vận động', '6–12 tuổi', 'Bộ cọc và vòng ném nhiều màu phù hợp chơi ngoài trời, giúp bé luyện sự khéo léo, ước lượng khoảng cách và vận động toàn thân.', 16.90, 44, '/toys/products/vong-nem-muc-tieu-san-vuon.svg');

CREATE TABLE orders (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id INT UNSIGNED NOT NULL,
  toy_id INT UNSIGNED NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  total_price DECIMAL(12,2) NOT NULL,
  status VARCHAR(50) DEFAULT 'Pending',
  payment_method VARCHAR(20) NOT NULL DEFAULT 'cod',
  payment_status VARCHAR(20) NOT NULL DEFAULT 'Unpaid',
  recipient_name VARCHAR(100) NOT NULL,
  recipient_phone VARCHAR(20) NOT NULL,
  shipping_address VARCHAR(255) NOT NULL,
  note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  FOREIGN KEY (toy_id) REFERENCES toys(id) ON DELETE CASCADE
);

CREATE TABLE order_items (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id INT UNSIGNED NOT NULL,
  toy_id INT UNSIGNED NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  unit_price DECIMAL(12,2) NOT NULL DEFAULT 0,
  line_total DECIMAL(12,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (toy_id) REFERENCES toys(id) ON DELETE CASCADE
);

INSERT INTO orders (
  customer_id,
  toy_id,
  quantity,
  total_price,
  status,
  payment_method,
  payment_status,
  recipient_name,
  recipient_phone,
  shipping_address,
  note
) VALUES
(1, 1, 3, 49.40, 'Completed', 'cod', 'Paid', 'Nguyễn Văn A', '0901234567', 'Quận 1, TP.HCM', 'Giao trong giờ hành chính'),
(2, 4, 2, 51.20, 'Pending', 'online', 'Paid', 'Trần Thị B', '0912345678', 'Quận 3, TP.HCM', 'Gọi trước khi giao'),
(3, 15, 1, 48.50, 'Pending', 'cod', 'Unpaid', 'Lê Văn C', '0923456789', 'Bình Thạnh, TP.HCM', 'Tặng kèm túi giấy nếu có');

INSERT INTO order_items (order_id, toy_id, quantity, unit_price, line_total) VALUES
(1, 1, 1, 12.50, 12.50),
(1, 2, 1, 14.90, 14.90),
(1, 10, 2, 9.80, 19.60),
(1, 16, 1, 15.20, 15.20),
(2, 4, 1, 16.00, 16.00),
(2, 11, 1, 18.60, 18.60),
(2, 13, 1, 17.40, 17.40),
(3, 15, 1, 48.50, 48.50);

CREATE TABLE warehouse_receipts (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  employee_id INT UNSIGNED NOT NULL,
  toy_id INT UNSIGNED NOT NULL,
  quantity INT NOT NULL,
  import_price DECIMAL(12,2) NOT NULL,
  supplier_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (toy_id) REFERENCES toys(id) ON DELETE CASCADE
);

INSERT INTO warehouse_receipts (employee_id, toy_id, quantity, import_price, supplier_name) VALUES
(1, 1, 45, 7.20, 'Montessori Việt'),
(1, 4, 52, 9.80, 'Mô hình Sài Gòn'),
(1, 8, 26, 18.40, 'STEM Kids Supply'),
(1, 12, 11, 34.00, 'Outdoor Fun VN'),
(1, 16, 55, 8.10, 'Xưởng Bông Mềm');

INSERT INTO warehouse_receipts (employee_id, toy_id, quantity, import_price, supplier_name) VALUES
(1, 30, 24, 11.40, 'Creative Blocks VN'),
(1, 31, 18, 9.60, 'Roleplay Studio Kids'),
(1, 32, 30, 6.80, 'Outdoor Fun VN');

DELIMITER //

DROP TRIGGER IF EXISTS trg_orders_before_insert_set_payment_status//
CREATE TRIGGER trg_orders_before_insert_set_payment_status
BEFORE INSERT ON orders
FOR EACH ROW
BEGIN
  IF NEW.status IS NULL OR TRIM(NEW.status) = '' THEN
    SET NEW.status = 'Pending';
  END IF;

  IF NEW.payment_method IS NULL OR TRIM(NEW.payment_method) = '' THEN
    SET NEW.payment_method = 'cod';
  END IF;

  SET NEW.payment_status = CASE
    WHEN NEW.payment_method = 'online' THEN 'Paid'
    ELSE 'Unpaid'
  END;
END//

DROP TRIGGER IF EXISTS trg_orders_before_update_set_payment_status//
CREATE TRIGGER trg_orders_before_update_set_payment_status
BEFORE UPDATE ON orders
FOR EACH ROW
BEGIN
  IF NEW.payment_method IS NULL OR TRIM(NEW.payment_method) = '' THEN
    SET NEW.payment_method = 'cod';
  END IF;

  IF NEW.payment_status IS NULL OR TRIM(NEW.payment_status) = '' THEN
    SET NEW.payment_status = CASE
      WHEN NEW.payment_method = 'online' THEN 'Paid'
      ELSE 'Unpaid'
    END;
  END IF;
END//

DROP TRIGGER IF EXISTS trg_order_items_before_insert_validate_price//
CREATE TRIGGER trg_order_items_before_insert_validate_price
BEFORE INSERT ON order_items
FOR EACH ROW
BEGIN
  DECLARE v_toy_exists INT DEFAULT 0;
  DECLARE v_stock INT DEFAULT 0;
  DECLARE v_price DECIMAL(12,2) DEFAULT 0;

  IF NEW.quantity IS NULL OR NEW.quantity <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'order_items.quantity must be greater than 0';
  END IF;

  SELECT COUNT(*) INTO v_toy_exists
  FROM toys
  WHERE id = NEW.toy_id;

  IF v_toy_exists = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Toy does not exist for order_items';
  END IF;

  SELECT stock, price
  INTO v_stock, v_price
  FROM toys
  WHERE id = NEW.toy_id
  FOR UPDATE;

  IF v_stock < NEW.quantity THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Not enough stock to create order item';
  END IF;

  SET NEW.unit_price = v_price;
  SET NEW.line_total = ROUND(v_price * NEW.quantity, 2);
END//

DROP TRIGGER IF EXISTS trg_order_items_after_insert_reduce_stock//
CREATE TRIGGER trg_order_items_after_insert_reduce_stock
AFTER INSERT ON order_items
FOR EACH ROW
BEGIN
  UPDATE toys
  SET stock = stock - NEW.quantity
  WHERE id = NEW.toy_id;
END//

DROP TRIGGER IF EXISTS trg_orders_after_update_cancelled_restore_stock//
CREATE TRIGGER trg_orders_after_update_cancelled_restore_stock
AFTER UPDATE ON orders
FOR EACH ROW
BEGIN
  DECLARE v_item_count INT DEFAULT 0;

  IF OLD.status <> 'Cancelled' AND NEW.status = 'Cancelled' THEN
    SELECT COUNT(*) INTO v_item_count
    FROM order_items
    WHERE order_id = NEW.id;

    IF v_item_count > 0 THEN
      UPDATE toys t
      JOIN (
        SELECT toy_id, SUM(quantity) AS total_quantity
        FROM order_items
        WHERE order_id = NEW.id
        GROUP BY toy_id
      ) oi ON oi.toy_id = t.id
      SET t.stock = t.stock + oi.total_quantity;
    ELSEIF OLD.toy_id IS NOT NULL AND OLD.quantity > 0 THEN
      UPDATE toys
      SET stock = stock + OLD.quantity
      WHERE id = OLD.toy_id;
    END IF;
  END IF;
END//

DROP TRIGGER IF EXISTS trg_warehouse_receipts_before_insert_validate//
CREATE TRIGGER trg_warehouse_receipts_before_insert_validate
BEFORE INSERT ON warehouse_receipts
FOR EACH ROW
BEGIN
  DECLARE v_toy_exists INT DEFAULT 0;

  IF NEW.quantity IS NULL OR NEW.quantity <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'warehouse_receipts.quantity must be greater than 0';
  END IF;

  IF NEW.import_price IS NULL OR NEW.import_price < 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'warehouse_receipts.import_price must be non-negative';
  END IF;

  SELECT COUNT(*) INTO v_toy_exists
  FROM toys
  WHERE id = NEW.toy_id;

  IF v_toy_exists = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Toy does not exist for warehouse receipt';
  END IF;
END//

DROP TRIGGER IF EXISTS trg_warehouse_receipts_after_insert_increase_stock//
CREATE TRIGGER trg_warehouse_receipts_after_insert_increase_stock
AFTER INSERT ON warehouse_receipts
FOR EACH ROW
BEGIN
  UPDATE toys
  SET stock = stock + NEW.quantity
  WHERE id = NEW.toy_id;
END//

DROP TRIGGER IF EXISTS trg_account_requests_after_update_approve_account//
CREATE TRIGGER trg_account_requests_after_update_approve_account
AFTER UPDATE ON account_requests
FOR EACH ROW
BEGIN
  IF OLD.status = 'pending' AND NEW.status = 'approved' THEN
    IF NEW.type = 'customer' THEN
      INSERT INTO customers (name, phone, email, address, username, password)
      VALUES (
        NEW.name,
        NEW.phone,
        COALESCE(NULLIF(NEW.email, ''), CONCAT(NEW.username, '@pending.local')),
        COALESCE(NULLIF(NEW.address, ''), 'Chua cap nhat'),
        NEW.username,
        NEW.password
      );
    ELSE
      INSERT INTO employees (name, role, phone, salary, username, password)
      VALUES (
        NEW.name,
        COALESCE(NULLIF(NEW.employee_role, ''), 'Nhan vien'),
        NEW.phone,
        0,
        NEW.username,
        NEW.password
      );
    END IF;
  END IF;
END//

DELIMITER ;

-- Kiem tra du lieu sau khi import
SELECT COUNT(*) AS total_toys FROM toys;
SELECT id, name FROM toys ORDER BY id;
