import { Order, OrderType, OrderStatus } from '../models/order.model';
import { generateReceipt, Receipt } from '../services/printing.service';

// Re-using the simple expect from the other test files
const expect = (actual: any) => ({
  toBe: (expected: any) => {
    if (actual !== expected) throw new Error(`FAIL: Expected ${JSON.stringify(actual)} to be ${JSON.stringify(expected)}`);
  },
  toBeDefined: () => {
    if (actual === undefined || actual === null) throw new Error(`FAIL: Expected value to be defined but it was not.`);
  },
  toContain: (substring: string) => {
    if (typeof actual !== 'string' || !actual.includes(substring)) throw new Error(`FAIL: Expected "${actual}" to contain "${substring}"`);
  }
});

// --- Test Suite ---
console.log("--- Running Test Suite: Printing Service ---");

try {
  // Test Scenario 5: Print Bill
  console.log("\nRunning Scenario 5: Correct Bill Printing...");

  const orderToPrint: Order = {
    id: 'T-004',
    orderNumber: 'T004',
    type: 'dine_in',
    status: 'CLOSED',
    tableNumber: 7,
    items: [
      { product: { id: 'A003', name: 'ข้าวมันไก่ทอด', price: 60, category: 'ข้าวมันไก่', station: 'chef' }, quantity: 1, selectedModifiers: [], status: 'NEW' },
      { product: { id: 'C001', name: 'น้ำเปล่า', price: 10, category: 'เครื่องดื่ม', station: 'chef' }, quantity: 2, selectedModifiers: [], status: 'NEW' }
    ],
    createdAt: new Date(),
    createdBy: 'waiter-2'
  };

  // Action: Generate the receipt from the order
  const receipt = generateReceipt(orderToPrint);
  console.log("Generated Receipt Object:", receipt);

  // Assertions: Check if the receipt data is correct
  expect(receipt.header.orderId).toBe('T004');
  expect(receipt.header.table).toBe('โต๊ะ 7');
  expect(receipt.items.length).toBe(2);

  // Check item details
  expect(receipt.items[0].name).toBe('ข้าวมันไก่ทอด');
  expect(receipt.items[0].qty).toBe(1);
  expect(receipt.items[0].price).toBe(60);

  expect(receipt.items[1].name).toBe('น้ำเปล่า');
  expect(receipt.items[1].qty).toBe(2);
  expect(receipt.items[1].price).toBe(20);

  // Check total calculation
  const expectedTotal = (1 * 60) + (2 * 10);
  expect(receipt.total.amount).toBe(expectedTotal);

  // Check for QR code data (J.2)
  expect(receipt.qrCode).toBeDefined();
  // Check that the QR code payload contains the correct total amount
  expect(receipt.qrCode).toContain(`54${String(expectedTotal).length}${expectedTotal}`);

  console.log("✅ PASS: Receipt data generated correctly with correct items, total, and QR code.");

  console.log("\n--- Printing Service Tests Passed ---\n");

} catch (e: any) {
  console.error(`❌ TEST FAILED: ${e.message}`);
}
