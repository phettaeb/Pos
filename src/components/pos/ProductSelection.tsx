import React from 'react';
import { Order } from '../../models/order.model';
import { Product } from '../../models/product.model';

interface ProductSelectionProps {
  order: Order;
  onGoToCart: () => void;
  // In a real app, we'd have a function to add items to the order
  // onAddItem: (product: Product, quantity: number, modifiers: any) => void;
}

// Mock product data based on user's request
const mockProducts: Product[] = [
  { id: 'A001', name: 'ข้าวมันไก่ธรรมดา', price: 50, category: 'ข้าวมันไก่', station: 'chef' },
  { id: 'A002', name: 'ข้าวมันไก่สิงคโปร์', price: 60, category: 'ข้าวมันไก่', station: 'chef' },
  { id: 'A003', name: 'ข้าวมันไก่ทอด', price: 60, category: 'ข้าวมันไก่', station: 'chef' },
  { id: 'A004', name: 'ข้าวมันตับไก่', price: 60, category: 'ข้าวมันไก่', station: 'chef' },
  { id: 'A005', name: 'ข้าวยำไก่แซ่บ', price: 60, category: 'ข้าวมันไก่', station: 'chef' },
  // Add other categories for demonstration
  { id: 'B001', name: 'ชาเย็น', price: 30, category: 'ชา', station: 'tea_maker' },
  { id: 'C001', name: 'น้ำเปล่า', price: 10, category: 'เครื่องดื่ม', station: 'chef' },
];

export const ProductSelection: React.FC<ProductSelectionProps> = ({ order, onGoToCart }) => {

  const handleAddItem = (product: Product) => {
    // In a real implementation, this would trigger a modal to select modifiers
    // if product.modifierGroups is not empty.
    console.log(`Adding ${product.name} to order.`);
    // onAddItem(product, 1, {});
    alert(`${product.name} ถูกเพิ่มในตะกร้า (จำลอง)`);
  };

  return (
    <div className="product-selection">
      <div className="product-header">
        <h2>เลือกเมนู</h2>
        <button onClick={onGoToCart} className="primary-button">ดูตะกร้า</button>
      </div>
      <div className="product-grid">
        {mockProducts.map(p => (
          <div key={p.id} className="product-card" onClick={() => handleAddItem(p)}>
            <div className="product-name">{p.name}</div>
            <div className="product-price">{p.price}฿</div>
          </div>
        ))}
      </div>
    </div>
  );
};
