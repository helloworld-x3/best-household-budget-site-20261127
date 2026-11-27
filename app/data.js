// HomeLedger seed data: one household's November 2026 budget, in US dollars.
// Everything here is sample data for the demo household. The site loads this
// seed on first visit, then keeps the household's own edits in localStorage,
// so every figure on screen is real data the household entered or kept.

export const household = {
  name: 'Our household',
  month: 'November 2026',
  monthKey: '2026-11',
  // The demo "today": every date on the site is on or before this day.
  today: '2026-11-28',
};

export const incomeSources = [
  { source: 'Salaries — Northwind Studio', amount: 5400 },
  { source: 'Freelance design work', amount: 450 },
];

export const categories = [
  { id: 'housing', name: 'Housing', budget: 1650, color: '#166534' },
  { id: 'groceries', name: 'Groceries', budget: 640, color: '#15803d' },
  { id: 'transport', name: 'Transport', budget: 320, color: '#0e7490' },
  { id: 'utilities', name: 'Utilities', budget: 215, color: '#b45309' },
  { id: 'dining', name: 'Dining Out', budget: 280, color: '#be185d' },
  { id: 'entertainment', name: 'Entertainment', budget: 150, color: '#7c3aed' },
  { id: 'health', name: 'Health', budget: 180, color: '#0369a1' },
  { id: 'clothing', name: 'Clothing', budget: 120, color: '#a16207' },
  { id: 'subscriptions', name: 'Subscriptions', budget: 85, color: '#4d7c0f' },
  { id: 'savings', name: 'Savings', budget: 900, color: '#065f46' },
];

// Past months' total spending, for the Reports trend chart. November is
// computed live from the transactions below, so the chart always agrees.
export const pastMonths = [
  { month: 'Jun', spent: 3980 },
  { month: 'Jul', spent: 4210 },
  { month: 'Aug', spent: 3895 },
  { month: 'Sep', spent: 4120 },
  { month: 'Oct', spent: 4055 },
];

export const seedTransactions = [
  { id: 't01', date: '2026-11-01', desc: 'November salary — Northwind Studio', category: 'income', amount: 2700, type: 'income' },
  { id: 't02', date: '2026-11-01', desc: 'Rent — Maple Street apartment', category: 'housing', amount: 1650, type: 'expense' },
  { id: 't03', date: '2026-11-02', desc: 'Transfer to savings', category: 'savings', amount: 900, type: 'expense' },
  { id: 't04', date: '2026-11-02', desc: 'GreenMart — weekly groceries', category: 'groceries', amount: 148.2, type: 'expense' },
  { id: 't05', date: '2026-11-03', desc: 'Electric bill — City Power', category: 'utilities', amount: 132.4, type: 'expense' },
  { id: 't06', date: '2026-11-04', desc: 'Fuel — Metro station', category: 'transport', amount: 46, type: 'expense' },
  { id: 't07', date: '2026-11-05', desc: 'Corner Cafe — breakfast', category: 'dining', amount: 18.5, type: 'expense' },
  { id: 't08', date: '2026-11-06', desc: 'GreenMart — weekly groceries', category: 'groceries', amount: 96.75, type: 'expense' },
  { id: 't09', date: '2026-11-07', desc: 'Cinema tickets — family night', category: 'entertainment', amount: 32, type: 'expense' },
  { id: 't10', date: '2026-11-08', desc: 'Pharmacy — cold medicine', category: 'health', amount: 24.6, type: 'expense' },
  { id: 't11', date: '2026-11-10', desc: 'Internet — FiberLink', category: 'utilities', amount: 65, type: 'expense' },
  { id: 't12', date: '2026-11-11', desc: 'GreenMart — weekly groceries', category: 'groceries', amount: 121.4, type: 'expense' },
  { id: 't13', date: '2026-11-12', desc: 'Monthly bus pass', category: 'transport', amount: 58, type: 'expense' },
  { id: 't14', date: '2026-11-14', desc: 'Trattoria dinner — anniversary', category: 'dining', amount: 74, type: 'expense' },
  { id: 't15', date: '2026-11-15', desc: 'November salary — Northwind Studio', category: 'income', amount: 2700, type: 'income' },
  { id: 't16', date: '2026-11-15', desc: 'Gym membership', category: 'health', amount: 45, type: 'expense' },
  { id: 't17', date: '2026-11-16', desc: "Kids' shoes — Shoe Barn", category: 'clothing', amount: 68, type: 'expense' },
  { id: 't18', date: '2026-11-17', desc: 'Streaming — StreamHub', category: 'subscriptions', amount: 15.99, type: 'expense' },
  { id: 't19', date: '2026-11-18', desc: 'Phone — MobilePlus', category: 'utilities', amount: 92, type: 'expense' },
  { id: 't20', date: '2026-11-19', desc: 'GreenMart — weekly groceries', category: 'groceries', amount: 88.3, type: 'expense' },
  { id: 't21', date: '2026-11-20', desc: 'Freelance logo project — Baker Bakery', category: 'income', amount: 450, type: 'income' },
  { id: 't22', date: '2026-11-21', desc: 'Car insurance — SafeDrive', category: 'transport', amount: 118, type: 'expense' },
  { id: 't23', date: '2026-11-21', desc: 'Concert tickets — Riverside Hall', category: 'entertainment', amount: 120, type: 'expense' },
  { id: 't24', date: '2026-11-22', desc: 'Bookstore — two novels', category: 'entertainment', amount: 21.4, type: 'expense' },
  { id: 't25', date: '2026-11-23', desc: 'Takeout — Noodle House', category: 'dining', amount: 36.8, type: 'expense' },
  { id: 't26', date: '2026-11-24', desc: 'Dentist checkup', category: 'health', amount: 85, type: 'expense' },
  { id: 't27', date: '2026-11-25', desc: 'Winter jackets — two', category: 'clothing', amount: 112, type: 'expense' },
  { id: 't28', date: '2026-11-26', desc: 'GreenMart — Thanksgiving shop', category: 'groceries', amount: 156.9, type: 'expense' },
  { id: 't29', date: '2026-11-27', desc: 'Coffee beans — Corner Cafe', category: 'dining', amount: 14.25, type: 'expense' },
  { id: 't30', date: '2026-11-09', desc: 'Pizza night — family', category: 'dining', amount: 28.9, type: 'expense' },
  { id: 't31', date: '2026-11-13', desc: 'Fuel — Metro station', category: 'transport', amount: 38.5, type: 'expense' },
  { id: 't32', date: '2026-11-24', desc: 'Lunch — office canteen', category: 'dining', amount: 12.4, type: 'expense' },
  { id: 't33', date: '2026-11-28', desc: 'Bus fare top-up', category: 'transport', amount: 12, type: 'expense' },
  { id: 't34', date: '2026-11-28', desc: 'Coffee — Corner Cafe', category: 'dining', amount: 6.75, type: 'expense' },
];

export const seedGoals = [
  { id: 'g1', name: 'Emergency fund', target: 10000, saved: 6000, note: 'Six months of essential spending, for the unexpected.' },
  { id: 'g2', name: 'Family vacation — coast trip', target: 2400, saved: 1250, note: 'A week by the sea next summer, flights included.' },
  { id: 'g3', name: 'New laptop', target: 1200, saved: 480, note: 'Replacing the ten-year-old laptop before it gives up.' },
];

export const seedBills = [
  { id: 'b1', name: 'Rent — Maple Street apartment', amount: 1650, due: '2026-11-01', paid: true },
  { id: 'b2', name: 'Electric — City Power', amount: 132.4, due: '2026-11-12', paid: true },
  { id: 'b3', name: 'Internet — FiberLink', amount: 65, due: '2026-11-15', paid: true },
  { id: 'b4', name: 'Phone — MobilePlus', amount: 92, due: '2026-11-18', paid: true },
  { id: 'b5', name: 'Water — City Water', amount: 48, due: '2026-11-20', paid: false },
  { id: 'b6', name: 'Car insurance — SafeDrive', amount: 118, due: '2026-11-25', paid: true },
  { id: 'b7', name: 'Gym membership — FitLife', amount: 45, due: '2026-11-15', paid: true },
  { id: 'b8', name: 'Streaming — StreamHub', amount: 15.99, due: '2026-11-17', paid: true },
];
