import React, { useState } from 'react';
import { Order, OrderType } from '../../models/order.model';
import { User } from '../../models/user.model';
import { OrderTypeSelection } from './OrderTypeSelection';
import { ProductSelection } from './ProductSelection';
import { CartView } from './CartView';

interface PosViewProps {
  currentUser: User;
}

type PosViewState = 'ORDER_TYPE_SELECTION' | 'PRODUCT_SELECTION' | 'CART_VIEW';

export const PosView: React.FC<PosViewProps> = ({ currentUser }) => {
  const [viewState, setViewState] = useState<PosViewState>('ORDER_TYPE_SELECTION');
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);

  const handleOrderTypeSelect = (type: OrderType, details: any) => {
    // In a real app, this would create a new Order object in the database
    // and set it to state. For now, we'll just log it.
    console.log(`New order started: ${type}`, details);
    // const newOrder = createNewOrder(type, details, currentUser);
    // setCurrentOrder(newOrder);
    setViewState('PRODUCT_SELECTION');
  };

  const handleGoToCart = () => {
    setViewState('CART_VIEW');
  };

  const handleGoToProductSelection = () => {
    setViewState('PRODUCT_SELECTION');
  };

  const handleNewOrder = () => {
    setCurrentOrder(null);
    setViewState('ORDER_TYPE_SELECTION');
  }

  const renderView = () => {
    switch (viewState) {
      case 'ORDER_TYPE_SELECTION':
        return <OrderTypeSelection onSelect={handleOrderTypeSelect} />;
      case 'PRODUCT_SELECTION':
        // This component would need the order to add items to it.
        // We'll pass a mock or the real order object.
        return <ProductSelection order={currentOrder!} onGoToCart={handleGoToCart} />;
      case 'CART_VIEW':
        // This component shows the current cart and allows checkout.
        return <CartView order={currentOrder!} onBack={handleGoToProductSelection} onNewOrder={handleNewOrder} />;
      default:
        return <OrderTypeSelection onSelect={handleOrderTypeSelect} />;
    }
  };

  return (
    <div className="pos-view">
      <header>
        <h1>POS System</h1>
        <span>User: {currentUser.name}</span>
      </header>
      <main>
        {renderView()}
      </main>
    </div>
  );
};
