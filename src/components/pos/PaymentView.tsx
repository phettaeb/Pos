import React, { useState } from 'react';
import { Order } from '../../models/order.model';
import { printReceipt, generateReceipt, openCashDrawer } from '../../services/printing.service';

interface PaymentViewProps {
  order: Order;
  onPaymentSuccess: () => void;
  onBack: () => void;
}

export const PaymentView: React.FC<PaymentViewProps> = ({ order, onPaymentSuccess, onBack }) => {
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'QR'>('CASH');

  const total = order.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const handleProcessPayment = () => {
    console.log(`Processing payment of ${total}฿ via ${paymentMethod}`);

    // 1. Generate receipt data
    const receiptData = generateReceipt(order);

    // 2. Simulate printing and cash drawer (J.3, C.4)
    // In a real app, these would be calls to a hardware integration service
    if (paymentMethod === 'CASH') {
      openCashDrawer();
    }
    printReceipt(receiptData);

    // 3. In a real app, we would now mark the order as 'CLOSED' in the database.
    // updateOrderStatus(order.id, 'CLOSED');

    alert('ชำระเงินสำเร็จ! กำลังพิมพ์ใบเสร็จ...');
    onPaymentSuccess(); // This would navigate back to the main POS screen
  };

  return (
    <div className="payment-view">
      <header>
        <h2>ชำระเงิน</h2>
        <button onClick={onBack}>&larr; กลับไปที่ตะกร้า</button>
      </header>
      <div className="bill-summary">
        <h3>สรุปยอด - {order.orderNumber} (โต๊ะ {order.tableNumber})</h3>
        <div className="bill-items-list">
          {order.items.map((item, index) => (
            <div key={index} className="bill-item">
              <span>{item.quantity}x {item.product.name}</span>
              <span>{(item.product.price * item.quantity).toFixed(2)}฿</span>
            </div>
          ))}
        </div>
        <hr/>
        <div className="bill-total">
          <strong>ยอดรวม:</strong>
          <strong>{total.toFixed(2)}฿</strong>
        </div>
      </div>

      <div className="payment-methods">
        <h3>เลือกวิธีชำระเงิน (J.1)</h3>
        <div className="method-buttons">
          <button
            onClick={() => setPaymentMethod('CASH')}
            className={`payment-button ${paymentMethod === 'CASH' ? 'active' : ''}`}>
            เงินสด
          </button>
          <button
            onClick={() => setPaymentMethod('QR')}
            className={`payment-button ${paymentMethod === 'QR' ? 'active' : ''}`}>
            โอน QR
          </button>
        </div>
      </div>

      {paymentMethod === 'QR' && (
        <div className="qr-code-display">
          <p>กรุณาสแกน QR Code บนใบเสร็จเพื่อชำระเงิน</p>
          {/* As per J.2, the QR is on the printed receipt, not on screen */}
        </div>
      )}

      <footer className="payment-actions">
        <button onClick={handleProcessPayment} className="primary-button pay-button">
          ยืนยันและรับชำระเงิน
        </button>
      </footer>
    </div>
  );
};
