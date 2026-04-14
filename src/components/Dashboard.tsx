import React from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  Box, 
  Users, 
  Wallet, 
  Target
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { cn, formatCurrency, formatNumber } from "../lib/utils";
import { DashboardState, Category, MonthlyData, Distributor } from "../types";

const COLORS = ["#0066CC", "#00C49F", "#FFBB28", "#FF8042", "#8884d8", "#82ca9d", "#ffc658", "#a4de6c"];

interface KPICardProps {
  title: string;
  value: string;
  icon: React.ElementType;
  tooltip: string;
  trend?: {
    value: string;
    isUp: boolean;
  };
  prevValue?: string;
  color: string;
}

const KPICard = ({ title, value, icon: Icon, tooltip, trend, prevValue, color }: KPICardProps) => {
  const isVeryLongValue = value.length > 16;
  const isLongValue = value.length > 12;
  
  return (
    <div className="bg-white rounded-3xl p-5 border border-slate-200 flex flex-col justify-between h-full group hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 relative">
      {/* Inner container for overflow-hidden elements like the background decoration */}
      <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50 rounded-bl-full -mr-12 -mt-12 transition-transform group-hover:scale-150 duration-700" />
      </div>
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className={cn("p-3 rounded-2xl shadow-lg shadow-current/10", color)}>
            <Icon className="w-5 h-5 text-white" />
          </div>
          {trend && (
            <div className={cn(
              "flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black tracking-tight shrink-0",
              trend.isUp ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-rose-50 text-rose-600 border border-rose-100"
            )}>
              {trend.isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {trend.value}
            </div>
          )}
        </div>
        <div className="min-w-0">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.15em] mb-1 truncate">{title}</p>
          <h3 className={cn(
            "font-black text-slate-900 tracking-tighter leading-none",
            isVeryLongValue ? "text-base" : isLongValue ? "text-lg" : "text-xl"
          )} title={value}>
            {value}
          </h3>
          {prevValue && (
            <p className="text-[9px] font-bold text-slate-400 mt-2">
              Anterior: <span className="text-slate-500">{prevValue}</span>
            </p>
          )}
        </div>
      </div>

      {/* Tooltip */}
      <div className="absolute bottom-full mb-4 left-1/2 -translate-x-1/2 px-4 py-3 bg-slate-900 text-white text-[11px] font-bold rounded-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all w-64 text-center z-[9999] shadow-2xl border border-slate-700 pointer-events-none translate-y-2 group-hover:translate-y-0">
        <div className="relative z-10">{tooltip}</div>
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-[8px] border-transparent border-t-slate-900" />
      </div>
    </div>
  );
};

interface DashboardProps {
  state: DashboardState;
}

export default function Dashboard({ state }: DashboardProps) {
  const { distributors, selectedDistributor, filterMode, selectedYear, selectedMonth } = state;

  // Get data to display
  const activeDistributors = selectedDistributor === "TODOS" 
    ? (Object.values(distributors))
    : [distributors[selectedDistributor as Distributor]];

  const monthKeys: (keyof MonthlyData)[] = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  
  // Helper to get month and year from YYYY-MM-DD string safely
  const getMonthAndYear = (dateStr: string) => {
    const [y, m] = dateStr.split("-").map(Number);
    return { month: m - 1, year: y };
  };

  const getRelevantData = () => {
    if (filterMode === "MES") {
      return {
        months: [selectedMonth],
        year: parseInt(selectedYear)
      };
    }
    if (filterMode === "ANO") {
      return {
        months: monthKeys,
        year: parseInt(selectedYear)
      };
    }
    if (filterMode === "ULTIMO_TRI") {
      // Current date is March 2026. Last Quarter is Oct-Dec 2025.
      return {
        months: ["out", "nov", "dez"] as (keyof MonthlyData)[],
        year: 2025
      };
    }
    return { months: [selectedMonth], year: parseInt(selectedYear) };
  };

  const { months: relevantMonths, year: targetYear } = getRelevantData();

  const getPreviousPeriodData = () => {
    if (filterMode === "MES") {
      const currentIndex = monthKeys.indexOf(selectedMonth);
      if (currentIndex === 0) {
        return {
          months: ["dez"] as (keyof MonthlyData)[],
          year: parseInt(selectedYear) - 1
        };
      }
      return {
        months: [monthKeys[currentIndex - 1]],
        year: parseInt(selectedYear)
      };
    }
    if (filterMode === "ANO") {
      return {
        months: monthKeys,
        year: parseInt(selectedYear) - 1
      };
    }
    if (filterMode === "ULTIMO_TRI") {
      // Previous tri would be Jul-Sep 2025
      return {
        months: ["jul", "ago", "set"] as (keyof MonthlyData)[],
        year: 2025
      };
    }
    return { months: [selectedMonth], year: parseInt(selectedYear) };
  };

  const { months: prevMonths, year: prevYear } = getPreviousPeriodData();

  // Calculate Sell-In totals
  const calculateSellInValue = (targetY: number, targetM: (keyof MonthlyData)[]) => {
    return activeDistributors.reduce((acc, d) => 
      acc + (d.sellInOrders || [])
        .filter(o => {
          const { month, year } = getMonthAndYear(o.date);
          const monthKey = monthKeys[month];
          return year === targetY && targetM.includes(monthKey);
        })
        .reduce((a, curr) => a + (curr.value || 0), 0), 0) || 0;
  };

  const calculateSellInVolume = (targetY: number, targetM: (keyof MonthlyData)[]) => {
    return activeDistributors.reduce((acc, d) => 
      acc + (d.sellInOrders || [])
        .filter(o => {
          const { month, year } = getMonthAndYear(o.date);
          const monthKey = monthKeys[month];
          return year === targetY && targetM.includes(monthKey);
        })
        .reduce((a, curr) => a + (curr.volume || 0), 0), 0) || 0;
  };

  const calculateSellOutValue = (targetY: number, targetM: (keyof MonthlyData)[]) => {
    return activeDistributors.reduce((acc, d) => {
      if (!d.sellOut) return acc;
      const yearData = d.sellOut.volumeFaturamento[targetY.toString() as any];
      if (!yearData) return acc;
      return acc + targetM.reduce((sum, m) => sum + (yearData[m] || 0), 0);
    }, 0);
  };

  const calculatePositivacao = (targetY: number, targetM: (keyof MonthlyData)[]) => {
    return activeDistributors.reduce((acc, d) => {
      if (!d.sellOut) return acc;
      const yearData = d.sellOut.cobertura[targetY.toString() as any];
      if (!yearData) return acc;
      const monthsWithData = targetM.filter(m => yearData[m] > 0);
      if (monthsWithData.length === 0) return acc;
      const latestMonth = monthsWithData[monthsWithData.length - 1];
      return acc + (yearData[latestMonth] || 0);
    }, 0);
  };

  const sellInTotalValue = calculateSellInValue(targetYear, relevantMonths);
  const prevSellInTotalValue = calculateSellInValue(prevYear, prevMonths);
  
  const sellInTotalVolume = calculateSellInVolume(targetYear, relevantMonths);
  const prevSellInTotalVolume = calculateSellInVolume(prevYear, prevMonths);

  const sellOutValue = calculateSellOutValue(targetYear, relevantMonths);
  const prevSellOutValue = calculateSellOutValue(prevYear, prevMonths);
  
  const positivacao = calculatePositivacao(targetYear, relevantMonths);
  const prevPositivacao = calculatePositivacao(prevYear, prevMonths);

  const calculateTrend = (current: number, previous: number) => {
    if (previous === 0) return null;
    const diff = ((current - previous) / previous) * 100;
    return {
      value: `${diff > 0 ? '+' : ''}${diff.toFixed(1)}%`,
      isUp: diff >= 0
    };
  };

  const sellInTrend = calculateTrend(sellInTotalValue, prevSellInTotalValue);
  const sellOutTrend = calculateTrend(sellOutValue, prevSellOutValue);
  const volumeTrend = calculateTrend(sellInTotalVolume, prevSellInTotalVolume);
  const positivacaoTrendMoM = calculateTrend(positivacao, prevPositivacao);
  
  // For trend, we'll use the YoY from the CSV if available for positivacao specifically as requested before, 
  // but now we also have MoM. Let's prioritize MoM for the "trend" display as per user request.
  
  // Goals attainment
  const calculateGoalsData = (targetY: string, targetM: string) => {
    return activeDistributors.reduce((acc, d) => {
      const periodGoals = (d.goals || []).filter(g => g.year === targetY && g.month === targetM);
      const target = periodGoals.reduce((sum, g) => sum + g.target, 0);
      
      const current = periodGoals.reduce((sum, goal) => {
        const goalCurrent = d.sellInOrders
          .filter(o => {
            const [y, m] = o.date.split("-").map(Number);
            const monthKeys: any[] = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
            return y.toString() === goal.year && monthKeys[m - 1] === goal.month && o.category === goal.category;
          })
          .reduce((acc, o) => acc + o.value, 0);
        return sum + goalCurrent;
      }, 0);

      return {
        target: acc.target + target,
        current: acc.current + current
      };
    }, { target: 0, current: 0 });
  };

  const goalsData = calculateGoalsData(selectedYear, selectedMonth);
  
  const getPrevMonthYear = () => {
    const currentIndex = monthKeys.indexOf(selectedMonth);
    if (currentIndex === 0) return { m: "dez", y: (parseInt(selectedYear) - 1).toString() };
    return { m: monthKeys[currentIndex - 1], y: selectedYear };
  };
  const prevMY = getPrevMonthYear();
  const prevGoalsData = calculateGoalsData(prevMY.y, prevMY.m);

  const goalAttainment = goalsData.target > 0 
    ? (goalsData.current / goalsData.target * 100).toFixed(1) 
    : "0.0";
  
  const prevGoalAttainment = prevGoalsData.target > 0
    ? (prevGoalsData.current / prevGoalsData.target * 100).toFixed(1)
    : "0.0";

  const goalTrend = calculateTrend(parseFloat(goalAttainment), parseFloat(prevGoalAttainment));

  // Chart Data: Use manual orders for Sell-In, and CSV for Sell-Out
  const chartData = monthKeys.map((m, i) => {
    const manualMonthSellIn = activeDistributors.reduce((acc, d) => 
      acc + (d.sellInOrders || [])
        .filter(o => {
          const { month, year } = getMonthAndYear(o.date);
          return month === i && year === targetYear;
        })
        .reduce((a, curr) => a + (curr.value || 0), 0), 0) || 0;

    return {
      name: (m as string).toUpperCase(),
      sellIn: manualMonthSellIn,
      sellOut: activeDistributors.reduce((acc, d) => 
        acc + (d.sellOut ? d.sellOut.volumeFaturamento[targetYear.toString() as any]?.[m] || 0 : 0), 0)
    };
  });
  // If ANO mode, show all months. If MES mode, show up to selected month. If TRI mode, show the 3 months.
  const filteredChartData = filterMode === "ANO" ? chartData : 
                           filterMode === "MES" ? chartData.slice(0, monthKeys.indexOf(selectedMonth) + 1) :
                           chartData.filter(d => ["OUT", "NOV", "DEZ"].includes(d.name));

  // Categories aggregation
  const categoriesMap: Record<string, number> = {};
  const prevCategoriesMap: Record<string, number> = {};
  activeDistributors.forEach(d => {
    if (d.sellOut) {
      Object.entries(d.sellOut.faturamentoPorCategoria).forEach(([name, years]) => {
        const yearData = years[targetYear.toString() as any];
        if (yearData) {
          const periodValue = relevantMonths.reduce((sum, m) => sum + (yearData[m] || 0), 0);
          categoriesMap[name] = (categoriesMap[name] || 0) + periodValue;
        }
        
        const prevYearData = years[prevYear.toString() as any];
        if (prevYearData) {
          const prevPeriodValue = prevMonths.reduce((sum, m) => sum + (prevYearData[m] || 0), 0);
          prevCategoriesMap[name] = (prevCategoriesMap[name] || 0) + prevPeriodValue;
        }
      });
    }
  });

  const categoriesData = Object.entries(categoriesMap)
    .map(([name, value]) => ({ 
      name, 
      value,
      trend: calculateTrend(value, prevCategoriesMap[name] || 0)
    }))
    .filter(c => c.value > 0);

  return (
    <div className="space-y-10 pb-24 relative">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-6">
        <KPICard 
          title="Sell-In (Puxada)" 
          value={formatCurrency(sellInTotalValue)} 
          icon={TrendingUp} 
          tooltip={`Total faturado pela Camil para o distribuidor no período selecionado`}
          color="bg-blue-600"
          trend={sellInTrend || undefined}
          prevValue={prevSellInTotalValue > 0 ? formatCurrency(prevSellInTotalValue) : undefined}
        />
        <KPICard 
          title="Sell-Out" 
          value={formatCurrency(sellOutValue)} 
          icon={TrendingDown} 
          tooltip={`Total faturado pelo distribuidor para o varejo no período selecionado`}
          color="bg-emerald-600"
          trend={sellOutTrend || undefined}
          prevValue={prevSellOutValue > 0 ? formatCurrency(prevSellOutValue) : undefined}
        />
        <KPICard 
          title="Volume Total" 
          value={`${formatNumber(sellInTotalVolume)} un`} 
          icon={Box} 
          tooltip={`Volume total de produtos comprados pelo distribuidor no período selecionado`}
          color="bg-indigo-600"
          trend={volumeTrend || undefined}
          prevValue={prevSellInTotalVolume > 0 ? `${formatNumber(prevSellInTotalVolume)} un` : undefined}
        />
        <KPICard 
          title="Positivação" 
          value={`${formatNumber(positivacao)} PDVs`} 
          icon={Users} 
          tooltip={`Número de pontos de venda únicos no período selecionado`}
          color="bg-violet-600"
          trend={positivacaoTrendMoM || undefined}
          prevValue={prevPositivacao > 0 ? `${formatNumber(prevPositivacao)} PDVs` : undefined}
        />
        <KPICard 
          title="Saldo C/C" 
          value={formatCurrency(0)} 
          icon={Wallet} 
          tooltip="Saldo atual da conta corrente de verbas comerciais"
          color="bg-teal-600"
        />
        <KPICard 
          title="Meta Atingida" 
          value={`${goalAttainment}%`} 
          icon={Target} 
          tooltip="Percentual de atingimento da meta de vendas do mês"
          color="bg-amber-600"
          trend={goalTrend || undefined}
          prevValue={prevGoalAttainment !== "0.0" ? `${prevGoalAttainment}%` : undefined}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Evolução Sell-In vs Sell-Out</h3>
              <p className="text-sm font-bold text-slate-400 mt-0.5">Comparativo mensal de faturamento</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-brand-primary" />
                <span className="text-xs font-bold text-slate-500">Sell-In</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-xs font-bold text-slate-500">Sell-Out</span>
              </div>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={filteredChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSellIn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0066CC" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#0066CC" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSellOut" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="8 8" vertical={false} stroke="#F1F5F9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fill: "#94A3B8", fontWeight: 700 }} 
                  dy={15}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fill: "#94A3B8", fontWeight: 700 }}
                  tickFormatter={(val) => `R$ ${val >= 1000 ? (val / 1000).toFixed(0) + 'k' : val}`}
                />
                <Tooltip 
                  cursor={{ stroke: '#E2E8F0', strokeWidth: 2 }}
                  contentStyle={{ 
                    borderRadius: "24px", 
                    border: "none", 
                    boxShadow: "0 25px 50px -12px rgb(0 0 0 / 0.15)",
                    padding: "16px 20px"
                  }}
                  itemStyle={{ fontSize: "12px", fontWeight: 900 }}
                  labelStyle={{ fontSize: "10px", fontWeight: 900, color: "#94A3B8", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.1em" }}
                />
                <Area 
                  type="monotone" 
                  dataKey="sellIn" 
                  stroke="#0066CC" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorSellIn)" 
                  name="Sell-In"
                  animationDuration={2000}
                />
                <Area 
                  type="monotone" 
                  dataKey="sellOut" 
                  stroke="#10B981" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorSellOut)" 
                  name="Sell-Out"
                  animationDuration={2000}
                  animationBegin={400}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col">
          <div className="mb-8">
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Mix de Categorias</h3>
            <p className="text-sm font-bold text-slate-400 mt-0.5">Distribuição de Sell-Out</p>
          </div>
          <div className="flex-1 flex flex-col justify-center">
            <div className="h-[280px] w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoriesData}
                    cx="50%"
                    cy="50%"
                    innerRadius={85}
                    outerRadius={115}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                    animationDuration={2000}
                  >
                    {categoriesData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: "24px", 
                      border: "none", 
                      boxShadow: "0 25px 50px -12px rgb(0 0 0 / 0.15)",
                      padding: "16px 20px"
                    }}
                    itemStyle={{ fontSize: "12px", fontWeight: 900 }}
                    formatter={(value: number, name: string) => [formatCurrency(value), name]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Total Mix</p>
                <p className="text-xl font-black text-slate-900 tracking-tight font-mono">{formatCurrency(sellOutValue)}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-10">
              {categoriesData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50/50 border border-slate-100/50 hover:bg-white hover:shadow-md transition-all duration-300">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">{entry.name}</p>
                      {entry.trend && (
                        <span className={cn(
                          "text-[8px] font-black",
                          entry.trend.isUp ? "text-emerald-500" : "text-rose-500"
                        )}>
                          {entry.trend.isUp ? "↑" : "↓"}{entry.trend.value}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-black text-slate-900 font-mono">{formatCurrency(entry.value)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
