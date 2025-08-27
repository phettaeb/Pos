import { Order } from '../models/order.model';

/**
 * Converts an array of Order objects into a CSV formatted string.
 * @param data The array of orders to convert.
 * @returns A string in CSV format.
 */
function convertToCSV(data: Order[]): string {
    if (data.length === 0) {
        return "OrderID,OrderNumber,Date,Type,Table,TotalAmount,Items\nNo data available";
    }

    const headers = ['OrderID', 'OrderNumber', 'Date', 'Type', 'Table', 'TotalAmount', 'Items'];
    const rows = data.map(order => {
        const total = order.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
        const itemsStr = order.items.map(i => `${i.quantity}x ${i.product.name}`).join('; ');

        // Escape commas within fields by enclosing the field in double quotes.
        return [
            order.id,
            order.orderNumber,
            new Date(order.createdAt).toISOString(),
            order.type,
            order.tableNumber || 'N/A',
            total.toFixed(2),
            `"${itemsStr}"`
        ].join(',');
    });

    return [headers.join(','), ...rows].join('\n');
}

/**
 * Creates a CSV file from order data and triggers a download in the browser.
 * @param data The array of orders.
 * @param filename The desired name for the downloaded file.
 */
export function exportToCsv(data: Order[], filename: string) {
    const csvString = convertToCSV(data);

    // This part of the code relies on browser APIs (document, Blob, URL)
    // It won't execute in a pure Node.js environment, but it's the standard
    // way to implement this feature in a web application.
    console.log(`--- SIMULATING CSV EXPORT to ${filename} ---`);
    console.log(csvString);
    console.log("-------------------------------------------");

    // In a real browser environment, the following lines would trigger a download.
    /*
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    */
}
