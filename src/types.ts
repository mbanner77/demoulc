export interface Customer {
  id: string;
  name: string;
  email: string;
  company: string;
  createdAt: Date;
}

export interface Order {
  id: string;
  customerId: string;
  projectName: string;
  description: string;
  budgetHours: number;
  hourlyRate: number;
  startDate: Date;
  endDate?: Date;
  status: 'active' | 'completed' | 'paused';
  createdAt: Date;
}

export interface TimeEntry {
  id: string;
  orderId: string;
  date: Date;
  hours: number;
  description: string;
  createdAt: Date;
}

export interface AppState {
  customers: Customer[];
  orders: Order[];
  timeEntries: TimeEntry[];
}
