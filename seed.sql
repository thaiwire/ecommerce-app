USE ecommerce;

INSERT INTO customers (name, email) VALUES
  ('Alice Johnson', 'alice@example.com'),
  ('Bob Smith', 'bob@example.com'),
  ('Carol White', 'carol@example.com');

INSERT INTO products (name, price, stock) VALUES
  ('Wireless Headphones', 79.99, 50),
  ('Mechanical Keyboard', 129.99, 30),
  ('USB-C Hub', 39.99, 100),
  ('Webcam HD', 59.99, 25),
  ('Mouse Pad XL', 19.99, 75);

INSERT INTO orders (customer_id, total, status) VALUES
  (1, 159.98, 'delivered'),
  (2, 39.99, 'processing'),
  (3, 209.97, 'pending');

INSERT INTO order_items (order_id, product_id, quantity, price) VALUES
  (1, 1, 1, 79.99),
  (1, 3, 2, 39.99),
  (2, 3, 1, 39.99),
  (3, 2, 1, 129.99),
  (3, 1, 1, 79.99);
