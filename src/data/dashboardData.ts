import { Product } from '../types/Product';

export interface MonthlyDashboardPoint {
  month: string;
  customers: number;
  sales: number;
  revenue: number;
}

export interface SaleRecord {
  id: string;
  customer: string;
  date: string;
  items: number;
  total: number;
  status: 'Pago' | 'Processando' | 'Enviado';
}

export interface TopProductRecord {
  id: number;
  name: string;
  category: string;
  sold: number;
  revenue: number;
}

export const monthlyDashboardData: MonthlyDashboardPoint[] = [
  { month: 'Jan', customers: 8, sales: 24, revenue: 12840 },
  { month: 'Fev', customers: 10, sales: 31, revenue: 16720 },
  { month: 'Mar', customers: 13, sales: 42, revenue: 21880 },
  { month: 'Abr', customers: 11, sales: 38, revenue: 19640 },
  { month: 'Mai', customers: 16, sales: 51, revenue: 27490 },
  { month: 'Jun', customers: 18, sales: 57, revenue: 31980 },
  { month: 'Jul', customers: 19, sales: 63, revenue: 34230 },
  { month: 'Ago', customers: 22, sales: 70, revenue: 38910 },
  { month: 'Set', customers: 24, sales: 76, revenue: 42150 },
  { month: 'Out', customers: 28, sales: 88, revenue: 49260 },
  { month: 'Nov', customers: 31, sales: 96, revenue: 54890 },
  { month: 'Dez', customers: 35, sales: 108, revenue: 63540 },
];

export const latestSales: SaleRecord[] = [
  { id: 'PED-1028', customer: 'Mariana Costa', date: '2026-06-12', items: 3, total: 1289.9, status: 'Pago' },
  { id: 'PED-1027', customer: 'Rafael Lima', date: '2026-06-11', items: 1, total: 349.5, status: 'Enviado' },
  { id: 'PED-1026', customer: 'Camila Souza', date: '2026-06-10', items: 5, total: 2410.7, status: 'Pago' },
  { id: 'PED-1025', customer: 'Lucas Martins', date: '2026-06-09', items: 2, total: 799.8, status: 'Processando' },
  { id: 'PED-1024', customer: 'Bruna Almeida', date: '2026-06-08', items: 4, total: 1749.6, status: 'Pago' },
];

export const buildTopProducts = (products: Product[]): TopProductRecord[] => {
  const source = products.slice(0, 8);

  return source.map((product, index) => {
    const sold = Math.max(12, Math.round((product.rating?.count || 30) / (index + 2)));
    return {
      id: product.id,
      name: product.title,
      category: product.category,
      sold,
      revenue: Number((sold * product.price).toFixed(2)),
    };
  }).sort((a, b) => b.sold - a.sold);
};
