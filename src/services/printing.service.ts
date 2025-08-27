import { Order } from '../models/order.model';

// J.3: Define the structure for a receipt (58/80mm format)
export interface Receipt {
  header: {
    shopName: string;
    orderId: string;
    table: string;
    date: string;
  };
  items: {
    qty: number;
    name: string;
    price: number;
  }[];
  total: {
    amount: number;
  };
  footer: {
    thankYouMessage: string;
  };
  qrCode?: string; // Optional QR code data for payment
}

// Function to generate receipt data from an order object
export function generateReceipt(order: Order): Receipt {
  const totalAmount = order.items.reduce((sum, item) => {
    // In a real app, modifier price changes would be added here
    return sum + item.product.price * item.quantity;
  }, 0);

  const receipt: Receipt = {
    header: {
      shopName: "ร้านข้าวมันไก่",
      orderId: order.orderNumber,
      table: order.tableNumber ? `โต๊ะ ${order.tableNumber}` : (order.type === 'takeaway' ? 'กลับบ้าน' : 'เดลิเวอรี่'),
      date: new Date().toLocaleString('th-TH'),
    },
    items: order.items.map(item => ({
      qty: item.quantity,
      name: item.product.name, // Add modifiers to name in real version
      price: item.product.price * item.quantity,
    })),
    total: {
      amount: totalAmount,
    },
    footer: {
      thankYouMessage: "ขอบคุณที่ใช้บริการครับ",
    },
  };

  // J.2: The user wants a QR code on the printed receipt.
  // This would be the payload for a PromptPay QR generator library.
  // Format: |<version>|<type>|<promptpay_id>|<currency>|<amount>
  const promptPayId = '099-XXX-XXXX'; // Example
  receipt.qrCode = `|00020101021230${promptPayId.length}${promptPayId}5802TH54${String(totalAmount).length}${totalAmount}6304`; // Simplified PromptPay QR data

  return receipt;
}

/**
 * Mocks sending receipt data to a printer service.
 * @param receipt The receipt data object.
 */
export function printReceipt(receipt: Receipt) {
  console.log("--- START RECEIPT ---");
  console.log(receipt.header.shopName);
  console.log(`Order: ${receipt.header.orderId} Table: ${receipt.header.table}`);
  console.log(receipt.header.date);
  console.log("---------------------");
  receipt.items.forEach(item => {
    console.log(`${item.qty}x ${item.name} \t\t ${item.price.toFixed(2)}฿`);
  });
  console.log("---------------------");
  console.log(`TOTAL: \t\t ${receipt.total.amount.toFixed(2)}฿`);
  console.log("---------------------");
  console.log(receipt.footer.thankYouMessage);
  if (receipt.qrCode) {
      console.log(`[QR DATA: ${receipt.qrCode}]`);
  }
  console.log("---- END RECEIPT ----");
}

/**
 * Mocks sending a command to open the cash drawer.
 */
export function openCashDrawer() {
  console.log("[HARDWARE_ACTION] Cash drawer opened.");
}
