import React, { useState, useEffect } from 'react';
import { Order, OrderStatus } from '../../models/order.model';

type StationType = 'chef' | 'tea_maker';

interface OrderCardProps {
  order: Order;
  station: StationType;
  onUpdateStatus: (orderId: string, newStatus: OrderStatus) => void;
}

const SLA_MINUTES = 5;

export const OrderCard: React.FC<OrderCardProps> = ({ order, station, onUpdateStatus }) => {
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      // Timer starts from creation for NEW, from startedAt for IN_PROGRESS
      const startTime = order.status === 'IN_PROGRESS' ? order.startedAt : order.createdAt;
      if (startTime) {
        setElapsedTime(Math.floor((Date.now() - new Date(startTime).getTime()) / 1000));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [order.status, order.createdAt, order.startedAt]);

  const minutes = Math.floor(elapsedTime / 60);
  const seconds = elapsedTime % 60;

  // G.6: Change color on SLA breach
  const isSlaBreached = minutes >= SLA_MINUTES;
  const cardClasses = `order-card status-${order.status.toLowerCase()} ${isSlaBreached ? 'sla-breached' : ''}`;

  const itemsForStation = order.items.filter(item => item.product.station === station);

  // H.4: Confirm before changing status
  const handleStart = () => {
    if (window.confirm(`ยืนยันเริ่มทำออเดอร์ #${order.orderNumber}?`)) {
      onUpdateStatus(order.id, OrderStatus.IN_PROGRESS);
    }
  };

  const handleReady = () => {
     if (window.confirm(`ยืนยันออเดอร์ #${order.orderNumber} พร้อมเสิร์ฟ?`)) {
      onUpdateStatus(order.id, OrderStatus.READY);
    }
  };

  return (
    <div className={cardClasses}>
      <div className="card-header">
        <h3>{order.orderNumber} ({order.type === 'dine_in' ? `โต๊ะ ${order.tableNumber}` : order.type})</h3>
        <span className="timer">{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</span>
      </div>
      <ul className="item-list">
        {itemsForStation.map((item, index) => (
          <li key={index}>
            <span className="qty">{item.quantity}x</span>
            <span className="name">{item.product.name}</span>
            {/* Display modifiers and notes clearly */}
            {item.selectedModifiers.length > 0 &&
              <span className="mods">({item.selectedModifiers.map(m => m.option.name).join(', ')})</span>}
            {item.notes && <span className="notes">**{item.notes}**</span>}
          </li>
        ))}
      </ul>
      <div className="card-footer">
        {order.status === 'NEW' && <button className="start-button" onClick={handleStart}>เริ่มทำ</button>}
        {order.status === 'IN_PROGRESS' && <button className="ready-button" onClick={handleReady}>พร้อมเสิร์ฟ</button>}
      </div>
    </div>
  );
};
