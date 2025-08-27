import React, { useState, useEffect } from 'react';
import { Order, OrderStatus } from '../../models/order.model';
import { OrderCard } from './OrderCard';

type StationType = 'chef' | 'tea_maker';

interface KdsViewProps {
  station: StationType;
}

// Mock orders for the KDS, including items for both stations
const mockKdsOrders: Order[] = [
  {
    id: 'ORD-101', orderNumber: 'A101', type: 'dine_in', status: 'NEW', tableNumber: 1,
    items: [
      { product: { id: 'A001', name: 'ข้าวมันไก่ธรรมดา', price: 50, category: 'ข้าวมันไก่', station: 'chef' }, quantity: 1, selectedModifiers: [], status: 'NEW' },
      { product: { id: 'B001', name: 'ชาเย็น', price: 30, category: 'ชา', station: 'tea_maker' }, quantity: 1, selectedModifiers: [], status: 'NEW' }
    ],
    createdAt: new Date(Date.now() - 2 * 60 * 1000), // 2 minutes ago
    createdBy: 'user-1'
  },
  {
    id: 'ORD-102', orderNumber: 'A102', type: 'takeaway', status: 'IN_PROGRESS',
    items: [
      { product: { id: 'A003', name: 'ข้าวมันไก่ทอด', price: 60, category: 'ข้าวมันไก่', station: 'chef' }, quantity: 2, selectedModifiers: [], status: 'NEW' }
    ],
    createdAt: new Date(Date.now() - 4 * 60 * 1000), // 4 minutes ago
    startedAt: new Date(Date.now() - 1 * 60 * 1000), // started 1 minute ago
    createdBy: 'user-2'
  },
  {
    id: 'ORD-103', orderNumber: 'A103', type: 'delivery', status: 'NEW',
    items: [
      { product: { id: 'B002', name: 'ชามะนาว', price: 35, category: 'ชา', station: 'tea_maker' }, quantity: 1, selectedModifiers: [], status: 'NEW' }
    ],
    createdAt: new Date(Date.now() - 6 * 60 * 1000), // 6 minutes ago (SLA breach candidate)
    createdBy: 'user-1'
  }
];

export const KdsView: React.FC<KdsViewProps> = ({ station }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState<OrderStatus>(OrderStatus.NEW);

  useEffect(() => {
    // In a real app, this would be a WebSocket subscription
    // that pushes updates in real-time.
    // For now, we simulate fetching and filtering once.
    const filteredOrders = mockKdsOrders.filter(order =>
      order.items.some(item => item.product.station === station)
    );
    setOrders(filteredOrders);

    // Simulate new order sound (H.7, K.1)
    // This would be triggered by the WebSocket 'new_order' event
    const newOrderSound = new Audio('/path/to/short-sound.mp3'); // Placeholder path
    // newOrderSound.play();

  }, [station]);

  const handleUpdateOrderStatus = (orderId: string, newStatus: OrderStatus, newStartedAt?: Date) => {
    // This function simulates the real-time update that would be
    // pushed from the KDS, to the server, and out to other clients.
    console.log(`Updating order ${orderId} to ${newStatus}`);
    setOrders(prevOrders => prevOrders.map(o =>
      o.id === orderId
        ? {
            ...o,
            status: newStatus,
            startedAt: newStatus === 'IN_PROGRESS' ? new Date() : o.startedAt,
            readyAt: newStatus === 'READY' ? new Date() : o.readyAt
          }
        : o
    ));
  };

  const ordersForTab = orders
    .filter(o => o.status === activeTab)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()); // H.5: Sort by time

  return (
    <div className="kds-view">
      <header className="kds-header">
        <h1>KDS - {station === 'chef' ? 'ครัวหลัก (ข้าวมันไก่ & เครื่องดื่ม)' : 'สถานีชา'}</h1>
        <nav className="kds-tabs">
          {/* H.1 & H.2: Tabs with live counters */}
          <button onClick={() => setActiveTab(OrderStatus.NEW)} className={activeTab === 'NEW' ? 'active' : ''}>
            คิวใหม่ ({orders.filter(o => o.status === 'NEW').length})
          </button>
          <button onClick={() => setActiveTab(OrderStatus.IN_PROGRESS)} className={activeTab === 'IN_PROGRESS' ? 'active' : ''}>
            กำลังทำ ({orders.filter(o => o.status === 'IN_PROGRESS').length})
          </button>
          <button onClick={() => setActiveTab(OrderStatus.READY)} className={activeTab === 'READY' ? 'active' : ''}>
            พร้อมเสิร์ฟ ({orders.filter(o => o.status === 'READY').length})
          </button>
        </nav>
      </header>
      <main className="kds-grid">
        {ordersForTab.length === 0
          ? <p className="no-orders-message">ไม่มีออเดอร์ในแท็บนี้</p>
          : ordersForTab.map(order => (
              <OrderCard
                key={order.id}
                order={order}
                station={station}
                onUpdateStatus={handleUpdateOrderStatus}
              />
            ))
        }
      </main>
    </div>
  );
};
