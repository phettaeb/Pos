// For options like size, toppings, etc.
export interface ModifierOption {
  name: string; // e.g., 'เล็ก', 'ใหญ่', 'บุกไข่มุก'
  priceChange: number; // e.g., 0 for 'เล็ก', 10 for 'ใหญ่'
}

// A group of options, e.g., 'ขนาด', 'ท็อปปิ้ง'
export interface ModifierGroup {
  id: string;
  name: string; // e.g., 'ขนาด', 'ท็อปปิ้ง'
  options: ModifierOption[];
  isRequired: boolean; // Does the user have to select one?
}

// Main product/menu item
export interface Product {
  id: string; // SKU like A001, A002
  name: string; // e.g., 'ข้าวมันไก่ธรรมดา'
  price: number;
  category: string; // e.g., 'ข้าวมันไก่', 'เครื่องดื่ม', 'ชา'
  // Which kitchen station is responsible for this product
  station: 'chef' | 'tea_maker';
  modifierGroups?: ModifierGroup[]; // Optional modifiers
}
