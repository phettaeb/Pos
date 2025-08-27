import React, { useState, useMemo } from 'react';
import { Order, OrderType, OrderStatus } from '../../models/order.model';
import { exportToCsv } from '../../services/csv.service';

// M.1: Mock data for generating reports.
const mockReportOrders: Order[] = [
    { id: 'ORD-1', orderNumber: 'A101', type: 'dine_in', status: 'CLOSED', tableNumber: 1, items: [{ product: { id: 'A001', name: 'ข้าวมันไก่ธรรมดา', price: 50, category: 'ข้าวมันไก่', station: 'chef' }, quantity: 2, selectedModifiers: [], status: 'NEW' }], createdAt: new Date(Date.now() - 1 * 24 * 36e5), closedAt: new Date(), createdBy: 'user-1' },
    { id: 'ORD-2', orderNumber: 'A102', type: 'takeaway', status: 'CLOSED', items: [{ product: { id: 'A003', name: 'ข้าวมันไก่ทอด', price: 60, category: 'ข้าวมันไก่', station: 'chef' }, quantity: 1, selectedModifiers: [], status: 'NEW' }, { product: { id: 'B001', name: 'ชาเย็น', price: 30, category: 'ชา', station: 'tea_maker' }, quantity: 1, selectedModifiers: [], status: 'NEW' }], createdAt: new Date(Date.now() - 2 * 24 * 36e5), closedAt: new Date(), createdBy: 'user-2' },
    { id: 'ORD-3', orderNumber: 'A103', type: 'delivery', status: 'CLOSED', items: [{ product: { id: 'A001', name: 'ข้าวมันไก่ธรรมดา', price: 50, category: 'ข้าวมันไก่', station: 'chef' }, quantity: 1, selectedModifiers: [], status: 'NEW' }], createdAt: new Date(Date.now() - 3 * 24 * 36e5), closedAt: new Date(), createdBy: 'user-1' },
    { id: 'ORD-4', orderNumber: 'A104', type: 'dine_in', status: 'CANCELED', tableNumber: 3, items: [{ product: { id: 'A002', name: 'ข้าวมันไก่สิงคโปร์', price: 60, category: 'ข้าวมันไก่', station: 'chef' }, quantity: 1, selectedModifiers: [], status: 'NEW' }], createdAt: new Date(Date.now() - 4 * 24 * 36e5), closedAt: new Date(), createdBy: 'user-1' },
];

// M.1: Components for individual report widgets
const TopProductsList = ({ data }: { data: Order[] }) => {
    const productCounts = data.flatMap(o => o.items).reduce((acc, item) => {
        acc[item.product.name] = (acc[item.product.name] || 0) + item.quantity;
        return acc;
    }, {} as Record<string, number>);

    const sortedProducts = Object.entries(productCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

    return (
        <div className="report-widget">
            <h4>เมนูขายดี</h4>
            <ol>
                {sortedProducts.map(([name, count]) => <li key={name}>{name} ({count} จาน)</li>)}
            </ol>
        </div>
    );
};

export const DashboardView: React.FC = () => {
    const [filter, setFilter] = useState<{ orderType: OrderType | 'ALL' }>({ orderType: 'ALL' });

    const filteredData = useMemo(() => {
        return mockReportOrders.filter(o => {
            const isTypeMatch = filter.orderType === 'ALL' || o.type === filter.orderType;
            return o.status === 'CLOSED' && isTypeMatch;
        });
    }, [filter]);

    const handleExport = () => {
        exportToCsv(filteredData, 'sales_report.csv');
        alert('รายงานถูกส่งออกเป็น CSV แล้ว (จำลอง)');
    };

    const totalSales = filteredData.reduce((sum, order) => sum + order.items.reduce((itemSum, i) => itemSum + i.product.price * i.quantity, 0), 0);
    const totalOrders = filteredData.length;

    return (
        <div className="dashboard-view">
            <header className="dashboard-header">
                <h2>Dashboard & Reports</h2>
                <div className="filters">
                    <label>
                        กรองตามประเภท:
                        <select onChange={e => setFilter({ orderType: e.target.value as any })}>
                            <option value="ALL">ทั้งหมด</option>
                            <option value="dine_in">ทานที่ร้าน</option>
                            <option value="takeaway">กลับบ้าน</option>
                            <option value="delivery">เดลิเวอรี่</option>
                        </select>
                    </label>
                    <button onClick={handleExport}>Export to CSV</button>
                </div>
            </header>
            <main className="dashboard-grid">
                <div className="metric-card">
                    <h4>ยอดขายรวม</h4>
                    <p>{totalSales.toFixed(2)}฿</p>
                </div>
                <div className="metric-card">
                    <h4>จำนวนออเดอร์</h4>
                    <p>{totalOrders}</p>
                </div>
                <div className="metric-card">
                    <h4>ยอดเฉลี่ยต่อบิล</h4>
                    <p>{(totalOrders > 0 ? totalSales / totalOrders : 0).toFixed(2)}฿</p>
                </div>
                <TopProductsList data={filteredData} />
                {/* Other reports like SLA breaches would be added here */}
            </main>
        </div>
    );
};
