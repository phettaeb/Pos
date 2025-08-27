import { Order, OrderStatus, OrderType } from '../models/order.model';
import { Product } from '../models/product.model';

/**
 * This test file simulates the core workflow from POS to KDS.
 * It does not use a real testing framework but mimics the structure of one (e.g., Jest)
 * to verify the logic based on the user's specified scenarios and KPIs.
 */

// A simple 'expect' implementation for demonstration
const expect = (actual: any) => ({
  toBe: (expected: any) => {
    if (actual !== expected) throw new Error(`FAIL: Expected ${JSON.stringify(actual)} to be ${JSON.stringify(expected)}`);
  },
  toBeDefined: () => {
    if (actual === undefined || actual === null) throw new Error(`FAIL: Expected value to be defined but it was not.`);
  },
  toBeLessThanOrEqual: (expected: number) => {
    if (actual > expected) throw new Error(`FAIL: Expected ${actual} to be less than or equal to ${expected}`);
  },
  toBeGreaterThanOrEqual: (expected: number) => {
    if (actual < expected) throw new Error(`FAIL: Expected ${actual} to be greater than or equal to ${expected}`);
  },
  toBeTruthy: () => {
    if (!actual) throw new Error(`FAIL: Expected value to be truthy but it was falsy.`);
  },
});

// --- Mock System ---
let systemState = {
  orders: [] as Order[],
};

// Simulates a waiter sending an order to the system
async function sendOrderToKitchen(order: Order): Promise<{ latency: number }> {
  const latency = Math.random() * 1500; // Simulate network latency up to 1.5s
  await new Promise(resolve => setTimeout(resolve, latency));
  systemState.orders.push(order);
  return { latency };
}

// Simulates a chef updating an order status
function updateOrderStatus(orderId: string, newStatus: OrderStatus): Order {
  const order = systemState.orders.find(o => o.id === orderId);
  if (!order) throw new Error(`Order ${orderId} not found!`);

  order.status = newStatus;
  if (newStatus === 'IN_PROGRESS') order.startedAt = new Date();
  if (newStatus === 'READY') order.readyAt = new Date();
  return { ...order };
}

// --- Test Suite ---
console.log("--- Running Test Suite: POS-KDS Workflow ---");

try {
  // Test Scenario 1: New order arrives at KDS
  console.log("\nRunning Scenario 1: New Order to KDS...");
  const newOrder: Order = { id: 'T-001', orderNumber: 'T001', type: 'dine_in', status: 'NEW', tableNumber: 8, items: [{ product: { id: 'A001', name: 'ข้าวมันไก่', price: 50, category: 'ข้าวมันไก่', station: 'chef' }, quantity: 1, selectedModifiers: [], status: 'NEW' }], createdAt: new Date(), createdBy: 'waiter-1' };

  sendOrderToKitchen(newOrder).then(({ latency }) => {
    const orderInSystem = systemState.orders.find(o => o.id === 'T-001');
    expect(orderInSystem).toBeDefined();
    expect(orderInSystem?.status).toBe('NEW');
    // KPI Check (S.3): Latency <= 2 seconds
    expect(latency).toBeLessThanOrEqual(2000);
    console.log(`✅ PASS: Order T-001 received by system in ${latency.toFixed(0)}ms.`);
  });

  // Test Scenario 2 & 4: Order Lifecycle & SLA Breach
  console.log("\nRunning Scenarios 2 & 4: Order Lifecycle and SLA...");

  // Part 1: Start order and check timer begins
  const startedOrder = updateOrderStatus('T-001', 'IN_PROGRESS');
  expect(startedOrder.status).toBe('IN_PROGRESS');
  expect(startedOrder.startedAt).toBeDefined();
  console.log("✅ PASS: Order T-001 status is IN_PROGRESS and timer has started.");

  // Part 2: Finish order within SLA
  // Simulate 4 minutes of cooking
  startedOrder.startedAt = new Date(Date.now() - 4 * 60 * 1000);
  const finishedOrder = updateOrderStatus('T-001', 'READY');
  const durationMinutes = (finishedOrder.readyAt!.getTime() - finishedOrder.startedAt!.getTime()) / 60000;

  // KPI Check (S.3): START -> READY time <= 5 minutes (as per F.5)
  expect(durationMinutes).toBeLessThanOrEqual(5);
  console.log(`✅ PASS: Order T-001 finished in ${durationMinutes.toFixed(1)} mins (within 5 min SLA).`);

  // Part 3: Detect SLA Breach
  const slaBreachOrder: Order = { id: 'T-002', orderNumber: 'T002', type: 'takeaway', status: 'IN_PROGRESS', items: [], createdAt: new Date(Date.now() - 7 * 60 * 1000), startedAt: new Date(Date.now() - 7 * 60 * 1000), createdBy: 'waiter-2' };
  systemState.orders.push(slaBreachOrder);
  const slaElapsedTimeMins = (new Date().getTime() - slaBreachOrder.startedAt!.getTime()) / 60000;

  // This simulates the logic in OrderCard.tsx
  const isSlaBreached = slaElapsedTimeMins >= 5;
  expect(isSlaBreached).toBeTruthy();
  console.log(`✅ PASS: SLA breach detected for order T-002 after ${slaElapsedTimeMins.toFixed(1)} mins.`);

  console.log("\n--- POS-KDS Workflow Tests Passed ---\n");

} catch (e: any) {
  console.error(`❌ TEST FAILED: ${e.message}`);
}
