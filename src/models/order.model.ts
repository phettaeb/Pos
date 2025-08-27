import { Product, ModifierOption } from './product.model';

export enum OrderType {
  DINE_IN = 'dine_in',
  TAKEAWAY = 'takeaway',
  DELIVERY = 'delivery',
}

export enum OrderStatus {
  NEW = 'NEW',
  IN_PROGRESS = 'IN_PROGRESS',
  READY = 'READY',
  CLOSED = 'CLOSED', // Paid and finished
  CANCELED = 'CANCELED',
}

// Represents a single item within an order, with its selected modifiers
export interface OrderItem {
  product: Product;
  quantity: number;
  selectedModifiers: {
    groupName: string;
    option: ModifierOption;
  }[];
  notes?: string; // e.g., 'ไม่เอาหนัง'
  status: 'NEW' | 'CANCELED' | 'REFIRED'; // Status for this specific item
}

// The main order object
export interface Order {
  id: string; // Unique order ID, e.g., #A001
  orderNumber: string; // Human-readable sequence
  type: OrderType;
  status: OrderStatus;

  // For Dine-in
  tableNumber?: number;

  // For Delivery
  deliveryInfo?: {
    platform: 'Shopee' | 'Grab' | 'LineMan';
    orderId: string; // The ID from the platform
  };

  items: OrderItem[];

  // Timestamps for SLA tracking
  createdAt: Date;
  startedAt?: Date; // When chef presses 'start'
  readyAt?: Date; // When chef presses 'ready'
  closedAt?: Date; // When bill is paid

  // Who created the order
  createdBy: string; // User ID
}
