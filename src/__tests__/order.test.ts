import { Order, OrderItem, OrderStatus, OrderType } from '../models/order.model';
import { Product } from '../models/product.model';

// Re-using the simple expect from the other test file
const expect = (actual: any) => ({
  toBe: (expected: any) => {
    if (actual !== expected) throw new Error(`FAIL: Expected ${JSON.stringify(actual)} to be ${JSON.stringify(expected)}`);
  },
  toEqual: (expected: any) => {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`FAIL: Expected ${JSON.stringify(actual)} to equal ${JSON.stringify(expected)}`);
  },
});

// --- Mock System ---
let systemState = {
  orders: [] as Order[],
};

/**
 * Simulates cancelling a specific item within an order.
 * As per F.3, this should be possible.
 * @param orderId The ID of the order to modify.
 * @param productIdToCancel The product ID of the item to remove.
 * @returns The modified order.
 */
function cancelOrderItem(orderId: string, productIdToCancel: string): Order {
  const order = systemState.orders.find(o => o.id === orderId);
  if (!order) throw new Error(`Order ${orderId} not found!`);

  const initialItemCount = order.items.length;
  order.items = order.items.filter(item => item.product.id !== productIdToCancel);

  if (order.items.length === initialItemCount) {
    console.warn(`[TEST] No item with product ID ${productIdToCancel} found in order ${orderId}.`);
  } else {
    console.log(`[TEST] Canceled item ${productIdToCancel} from order ${orderId}`);
  }

  return { ...order };
}

// --- Test Suite ---
console.log("--- Running Test Suite: Order Management ---");

try {
  // Setup: Create a base order to test against
  const initialOrder: Order = {
    id: 'T-003',
    orderNumber: 'T003',
    type: 'dine_in',
    status: 'IN_PROGRESS',
    tableNumber: 4,
    items: [
      { product: { id: 'A001', name: 'ข้าวมันไก่', price: 50, category: 'ข้าวมันไก่', station: 'chef' }, quantity: 2, selectedModifiers: [], status: 'NEW' },
      { product: { id: 'B001', name: 'ชาเย็น', price: 30, category: 'ชา', station: 'tea_maker' }, quantity: 1, selectedModifiers: [], status: 'NEW' }
    ],
    createdAt: new Date(),
    createdBy: 'waiter-1'
  };
  systemState.orders.push(initialOrder);

  // Test Scenario 3: Partial Cancellation
  console.log("\nRunning Scenario 3: Partial Cancellation...");

  const orderBeforeCancel = systemState.orders.find(o => o.id === 'T-003')!;
  expect(orderBeforeCancel.items.length).toBe(2);
  console.log("Initial state: Order has 2 items.");

  // Action: Customer cancels the tea ('ชาเย็น')
  const updatedOrder = cancelOrderItem('T-003', 'B001');

  // Assertions
  expect(updatedOrder.items.length).toBe(1);
  expect(updatedOrder.items[0].product.id).toBe('A001');
  console.log("✅ PASS: Item was successfully canceled. Order now has 1 item left.");

  console.log("\n--- Order Management Tests Passed ---\n");

} catch (e: any) {
  console.error(`❌ TEST FAILED: ${e.message}`);
}
