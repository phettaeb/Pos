export enum UserRole {
  WAITER = 'waiter',
  CHEF = 'chef',
  TEA_MAKER = 'tea_maker',
  MANAGER = 'manager',
}

export interface User {
  id: string; // Unique identifier
  name: string; // e.g., 'Waiter 1', 'Chef A'
  pin: string; // 4-6 digit PIN, should be hashed in a real app
  role: UserRole;
  isActive: boolean; // To manage active sessions
}
