import React, { useState } from 'react';
import { OrderType } from '../../models/order.model';

interface OrderTypeSelectionProps {
  onSelect: (type: OrderType, details: any) => void;
}

export const OrderTypeSelection: React.FC<OrderTypeSelectionProps> = ({ onSelect }) => {
  const [deliveryPlatform, setDeliveryPlatform] = useState<'Shopee' | 'Grab' | 'LineMan'>('Grab');
  const [deliveryId, setDeliveryId] = useState('');
  const [tableNumber, setTableNumber] = useState(1);

  const handleDineIn = () => {
    onSelect(OrderType.DINE_IN, { tableNumber });
  };

  const handleTakeaway = () => {
    onSelect(OrderType.TAKEAWAY, {});
  };

  const handleDelivery = () => {
    if (deliveryId.trim() === '') {
      alert('กรุณากรอกเลขเดลิเวอรี่');
      return;
    }
    onSelect(OrderType.DELIVERY, { platform: deliveryPlatform, orderId: deliveryId });
  };

  return (
    <div className="order-type-selection">
      <h2>เลือกประเภทออเดอร์</h2>

      <div className="dine-in-section card">
        <h3>ทานที่ร้าน</h3>
        <label>
          เลือกโต๊ะ:
          <select value={tableNumber} onChange={(e) => setTableNumber(parseInt(e.target.value, 10))}>
            {[...Array(10).keys()].map(n => <option key={n+1} value={n+1}>โต๊ะ {n+1}</option>)}
          </select>
        </label>
        <button onClick={handleDineIn}>ยืนยัน</button>
      </div>

      <div className="takeaway-section card">
        <h3>กลับบ้าน</h3>
        <button onClick={handleTakeaway}>ยืนยัน</button>
      </div>

      <div className="delivery-section card">
        <h3>เดลิเวอรี่</h3>
        <label>
          แพลตฟอร์ม:
          <select value={deliveryPlatform} onChange={(e) => setDeliveryPlatform(e.target.value as any)}>
            <option value="Grab">Grab</option>
            <option value="LineMan">LINE MAN</option>
            <option value="Shopee">Shopee</option>
          </select>
        </label>
        <label>
          เลขที่ออเดอร์:
          <input
            type="text"
            placeholder="กรอกเลขเดลิเวอรี่"
            value={deliveryId}
            onChange={(e) => setDeliveryId(e.target.value)}
          />
        </label>
        <button onClick={handleDelivery} disabled={!deliveryId.trim()}>ยืนยัน</button>
      </div>
    </div>
  );
};
