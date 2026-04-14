export type Category = 
  | "AÇÚCAR" 
  | "ADOÇANTE" 
  | "BISCOITOS" 
  | "CAFÉS" 
  | "MASSAS" 
  | "GRÃOS" 
  | "PESCADO" 
  | "TEMPEROS e MOLHOS" 
  | "MISTURAS"
  | "AZEITE";

export interface MonthlyData {
  jan: number;
  fev: number;
  mar: number;
  abr: number;
  mai: number;
  jun: number;
  jul: number;
  ago: number;
  set: number;
  out: number;
  nov: number;
  dez: number;
}

export interface SellOutData {
  volumeCompras: {
    "2024": MonthlyData;
    "2025": MonthlyData;
    "2026": MonthlyData;
    yoy: MonthlyData;
    ytd: MonthlyData;
  };
  volumeFaturamento: {
    "2024": MonthlyData;
    "2025": MonthlyData;
    "2026": MonthlyData;
    yoy: MonthlyData;
    ytd: MonthlyData;
  };
  faturamentoPorCategoria: Record<Category, {
    "2024": MonthlyData;
    "2025": MonthlyData;
    "2026": MonthlyData;
    yoy: MonthlyData;
  }>;
  coberturaPorCategoria: Record<Category, {
    "2024": MonthlyData;
    "2025": MonthlyData;
    "2026": MonthlyData;
    yoy: MonthlyData;
  }>;
  cobertura: {
    baseAtiva: MonthlyData;
    "2024": MonthlyData;
    "2025": MonthlyData;
    "2026": MonthlyData;
    yoy: MonthlyData;
    percentCobBaseAtiva: MonthlyData;
  };
}

export interface SellInOrder {
  id: string;
  date: string;
  category: Category;
  family?: string;
  productCode?: string;
  productName?: string;
  unit?: string;
  value: number;
  volume: number;
}

export type Distributor = "MAFRIO ALAGOAS" | "AÇAI SERGIPE";

export type Month = "jan" | "fev" | "mar" | "abr" | "mai" | "jun" | "jul" | "ago" | "set" | "out" | "nov" | "dez";
export type Year = "2024" | "2025" | "2026";
export type FilterMode = "MES" | "ANO" | "ULTIMO_TRI";

export interface Goal {
  id: string;
  category: Category;
  target: number;
  current: number;
  year: Year;
  month: Month;
}

export interface DashboardState {
  distributors: Record<Distributor, {
    sellOut: SellOutData | null;
    sellInOrders: SellInOrder[];
    goals: Goal[];
  }>;
  selectedDistributor: Distributor | "TODOS";
  filterMode: FilterMode;
  selectedYear: Year;
  selectedMonth: Month;
}
