USE toy_store;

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

SHOW TRIGGERS;
