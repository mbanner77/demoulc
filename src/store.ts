import type { AppState, Customer, Order, TimeEntry } from './types';

const STORAGE_KEY = 'ulc-time-tracking';

export const loadState = (): AppState => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const state = JSON.parse(stored);
      // Convert date strings back to Date objects
      state.customers = state.customers.map((c: Customer) => ({
        ...c,
        createdAt: new Date(c.createdAt)
      }));
      state.orders = state.orders.map((o: Order) => ({
        ...o,
        startDate: new Date(o.startDate),
        endDate: o.endDate ? new Date(o.endDate) : undefined,
        createdAt: new Date(o.createdAt)
      }));
      state.timeEntries = state.timeEntries.map((t: TimeEntry) => ({
        ...t,
        date: new Date(t.date),
        createdAt: new Date(t.createdAt)
      }));
      return state;
    }
  } catch (error) {
    console.error('Error loading state:', error);
  }
  return { customers: [], orders: [], timeEntries: [] };
};

export const saveState = (state: AppState): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Error saving state:', error);
  }
};

export const getOrderStats = (order: Order, timeEntries: TimeEntry[]) => {
  const entries = timeEntries.filter(e => e.orderId === order.id);
  const usedHours = entries.reduce((sum, e) => sum + e.hours, 0);
  const usedBudget = usedHours * order.hourlyRate;
  const totalBudget = order.budgetHours * order.hourlyRate;
  const remainingHours = order.budgetHours - usedHours;
  const remainingBudget = totalBudget - usedBudget;
  const percentUsed = (usedHours / order.budgetHours) * 100;
  
  return {
    usedHours,
    usedBudget,
    totalBudget,
    remainingHours,
    remainingBudget,
    percentUsed,
    isOverBudget: usedHours > order.budgetHours
  };
};
