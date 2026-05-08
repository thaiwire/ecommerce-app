export interface Customer {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  created_at: string;
}

export interface Order {
  id: number;
  customer_id: number;
  customer_name?: string;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  created_at: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  product_name?: string;
  quantity: number;
  price: number;
}

export interface CreateCustomerBody {
  name: string;
  email: string;
}

export interface CreateProductBody {
  name: string;
  price: number;
  stock: number;
}

export interface CreateOrderBody {
  customer_id: number;
  items: { product_id: number; quantity: number }[];
}
