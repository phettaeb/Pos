import React from 'react';
import { Order, OrderItem } from '../../models/order.model';

interface CartViewProps {
  order: Order | null; // Can be null if no order is active
  onBack: () => void;
  onNewOrder: () => void;
  // onUpdateItem: (item: OrderItem) => void;
  // onSendToKitchen: (order: Order) => void;
}

// We'll use a mock order since the state isn't fully wired up yet.
const mockOrder: Order = {
  id: 'ORD-123',
  orderNumber: 'A001',
  type: 'dine_in',
  status: 'NEW',
  tableNumber: 5,
  items: [
    {
      product: { id: 'A001', name: 'ข้าวมันไก่ธรรมดา', price: 50, category: 'ข้าวมันไก่', station: 'chef' },
      quantity: 2,
      selectedModifiers: [],
      status: 'NEW',
    },
    {
      product: { id: 'B001', name: 'ชาเย็น', price: 30, category: 'ชา', station: 'tea_maker' },
      quantity: 1,
      selectedModifiers: [],
      notes: 'หวานน้อย',
      status: 'NEW',
    },
  ],
  createdAt: new Date(),
  createdBy: 'user-1',
};


export const CartView: React.FC<CartViewProps> = ({ order, onBack, onNewOrder }) => {
  // Use the passed order if it exists, otherwise fall back to the mock for display purposes.
  const currentOrder = order || mockOrder;

  const total = currentOrder.items.reduce((sum, item) => {
    // In a real app, modifier price changes would be calculated here too.
    return sum + item.product.price * item.quantity;
  }, 0);

  const handleSendToKitchen = () => {
    // Confirmation step is required by the user prompt (F.5)
    if (window.confirm('แสดงสรุปออเดอร์\n\n' + currentOrder.items.map(i => `${i.quantity}x ${i.product.name}`).join('\n') + '\n\nยืนยันการส่งเข้าครัว?')) {
      console.log('Sending order to kitchen...', currentOrder);
      // onSendToKitchen(currentOrder);
      alert(`ส่งออเดอร์ #${currentOrder.orderNumber} เข้าครัวแล้ว (จำลอง)`);
      // After sending, clear the cart and start a new order (I.6)
      onNewOrder();
    }
  };

  return (
    <div className="cart-view">
      <h2>สรุปออเดอร์ (ยืนยันก่อนส่ง)</h2>
      <div className="order-details">
        <span>โต๊ะ: {currentOrder.tableNumber || 'N/A'}</span>
        <span>ประเภท: {currentOrder.type}</span>
      </div>
      <div className="cart-items-list">
        {currentOrder.items.length === 0
          ? <p>ตะกร้าว่าง</p>
          : currentOrder.items.map((item, index) => (
              <div key={index} className="cart-item">
                <span className="item-qty">{item.quantity}x</span>
                <span className="item-name">{item.product.name}</span>
                {item.notes && <span className="item-notes">({item.notes})</span>}
                <span className="item-price">{item.product.price * item.quantity}฿</span>
                {/* Add buttons for edit/delete later */}
              </div>
            ))
        }
      </div>
      <div className="cart-total">
        <strong>รวมทั้งสิ้น: {total}฿</strong>
      </div>
      <div className="cart-actions">
        <button onClick={onBack}>&larr; กลับไปเลือกเมนู</button>
        <button
          onClick={handleSendToKitchen}
          className="primary-button"
          disabled={currentOrder.items.length === 0}
        >
          ส่งเข้าครัว
        </button>
      </div>
    </div>
  );
};
