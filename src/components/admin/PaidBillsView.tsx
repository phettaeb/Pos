import React, { useState, useEffect } from 'react';
import { Order } from '../../models/order.model';

// Mock data for already paid orders
const mockPaidOrders: Order[] = [
  // This would be fetched from the database where status is 'CLOSED'
  {
    id: 'ORD-098', orderNumber: 'A098', type: 'dine_in', status: 'CLOSED', tableNumber: 2,
    items: [{ product: { id: 'A001', name: 'ข้าวมันไก่ธรรมดา', price: 50, category: 'ข้าวมันไก่', station: 'chef' }, quantity: 1, selectedModifiers: [], status: 'NEW' }],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    closedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    createdBy: 'user-1'
  },
  {
    id: 'ORD-099', orderNumber: 'A099', type: 'takeaway', status: 'CLOSED',
    items: [{ product: { id: 'A003', name: 'ข้าวมันไก่ทอด', price: 60, category: 'ข้าวมันไก่', station: 'chef' }, quantity: 2, selectedModifiers: [], status: 'NEW' }],
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    closedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    createdBy: 'user-2'
  }
];

interface PaidBillsViewProps {
  // In a real app, this would be tied to the logged-in user's role
  isManager: boolean;
}

export const PaidBillsView: React.FC<PaidBillsViewProps> = ({ isManager }) => {
  const [paidOrders, setPaidOrders] = useState<Order[]>([]);

  useEffect(() => {
    // Fetch paid orders from the service
    setPaidOrders(mockPaidOrders);
  }, []);

  const handleRefund = (order: Order) => {
    // J.5: Refund/cancel logic
    const reason = prompt('กรุณาใส่เหตุผลในการยกเลิกบิล:');
    if (reason && reason.trim() !== '') {
      console.log(`REFUNDING order ${order.orderNumber}. Reason: ${reason}`);
      // P.4: Notify manager
      alert(`[จำลอง] กำลังส่งแจ้งเตือนไปยังผู้จัดการ... เหตุผล: ${reason}`);
      // In a real app, this would update the order status to 'CANCELED' or 'REFUNDED'
      // and log the action in an audit log.
      setPaidOrders(prev => prev.filter(o => o.id !== order.id));
    } else {
      alert('จำเป็นต้องระบุเหตุผลในการยกเลิก');
    }
  };

  return (
    <div className="paid-bills-view">
      <h2>บิลที่ชำระเงินแล้ว (สำหรับการยกเลิก)</h2>
      <div className="paid-bills-list">
        {paidOrders.length === 0
          ? <p>ไม่มีบิลที่ชำระแล้ว</p>
          : paidOrders.map(order => (
              <div key={order.id} className="paid-bill-card">
                <div className="card-info">
                  <span><strong>#{order.orderNumber}</strong> ({order.type})</span>
                  <span>โต๊ะ: {order.tableNumber || 'N/A'}</span>
                  <span>ยอด: {order.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0).toFixed(2)}฿</span>
                  <span>ปิดบิลเมื่อ: {order.closedAt?.toLocaleString('th-TH')}</span>
                </div>
                <div className="card-actions">
                  {/* Per P.1, all roles can see everything, so no need to hide button */}
                  <button onClick={() => handleRefund(order)} className="refund-button">
                    คืนเงิน/ยกเลิกบิล
                  </button>
                </div>
              </div>
            ))
        }
      </div>
    </div>
  );
};
