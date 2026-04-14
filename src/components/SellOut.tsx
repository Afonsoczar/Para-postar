import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  TrendingDown, 
  BarChart3, 
  PieChart as PieChartIcon, 
  Users,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Info,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip as RechartsTooltip, 
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Area,
  AreaChart,
  ComposedChart,
  Bar
} from "recharts";
import { formatCurrency, formatNumber, cn } from "../lib/utils";
import { SellOutData, MonthlyData, Distributor, Category, FilterMode, Year, Month } from "../types";

interface SellOutProps {
  data: SellOutData | null;
  selectedDistributor: Distributor | "TODOS";
  filterMode: FilterMode;
  selectedYear: Year;
  selectedMonth: Month;
}

const MONTH_LABELS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const MONTH_KEYS: (keyof MonthlyData)[] = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

const TableRow = ({ label, data, isPercentage = false, isCurrency = false }: { label: string, data: MonthlyData, isPercentage?: boolean, isCurrency?: boolean }) => (
  <tr className="hover:bg-gray-50/50 transition-colors group">
    <td className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-r border-gray-100 bg-gray-50/30 group-hover:bg-gray-100/50 transition-colors">
      {label}
    </td>
    {MONTH_LABELS.map((month) => {
      const val = data ? data[month.toLowerCase() as keyof MonthlyData] : 0;
      return (
        <td key={month} className="px-4 py-5 text-xs font-bold text-gray-700 text-center font-mono">
          {isPercentage 
            ? <span className={cn((val || 0) >= 0 ? "text-emerald-600" : "text-red-600")}>{`${((val || 0) * 100).toFixed(0)}%`}</span>
            : isCurrency 
              ? formatCurrency(val || 0).replace("R$", "").trim() 
              : formatNumber(val || 0)}
        </td>
      );
    })}
  </tr>
);

const SectionHeader = ({ icon: Icon, title, color, tooltip, isExpanded, onToggle }: { icon: any, title: string, color: string, tooltip: string, isExpanded?: boolean, onToggle?: () => void }) => (
  <div className="flex items-center justify-between mb-6">
    <div className="flex items-center gap-4">
      <button 
        onClick={onToggle}
        className={cn("p-3 rounded-2xl shadow-inner transition-transform", color.replace('text-', 'bg-').replace('600', '100'), color, isExpanded ? "rotate-0" : "-rotate-90")}
      >
        <Icon className="w-6 h-6" />
      </button>
      <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase cursor-pointer" onClick={onToggle}>{title}</h2>
    </div>
    <div className="flex items-center gap-4">
      {onToggle && (
        <button 
          onClick={onToggle}
          className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-400"
        >
          {isExpanded ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
        </button>
      )}
      <div className="group relative">
        <Info className="w-5 h-5 text-gray-300 cursor-help hover:text-gray-400 transition-colors" />
        <div className="absolute bottom-full mb-3 right-0 px-4 py-3 bg-gray-900 text-white text-[10px] font-bold rounded-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all w-64 text-center z-[9999] shadow-2xl border border-gray-800 pointer-events-none leading-relaxed translate-y-2 group-hover:translate-y-0">
          <div className="relative z-10">{tooltip}</div>
          <div className="absolute top-full right-4 border-[6px] border-transparent border-t-gray-900" />
        </div>
      </div>
    </div>
  </div>
);

const COLORS = ['#2563eb', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899', '#84cc16'];

const CategoryPieChart = ({ data, title, isCurrency = true }: { data: any[], title: string, isCurrency?: boolean }) => (
  <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 h-[400px]">
    <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-6 text-center">{title}</h3>
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={5}
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <RechartsTooltip 
          contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
          formatter={(value: number, name: string) => [isCurrency ? formatCurrency(value) : `${formatNumber(value)} PDVs`, name]}
        />
        <Legend verticalAlign="bottom" height={36}/>
      </PieChart>
    </ResponsiveContainer>
  </div>
);

const createEmptyMonthlyData = () => ({
  jan: 0, fev: 0, mar: 0, abr: 0, mai: 0, jun: 0,
  jul: 0, ago: 0, set: 0, out: 0, nov: 0, dez: 0
});

export default function SellOut({ data, selectedDistributor, filterMode, selectedYear, selectedMonth }: SellOutProps) {
  const [selectedCategory, setSelectedCategory] = useState<Category | "">(
    data ? (Object.keys(data.faturamentoPorCategoria || {})[0] as Category) : ""
  );
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    volumeCompras: true,
    volumeFaturamento: true,
    cobertura: true,
    faturamentoCategoria: true,
    coberturaCategoria: true,
    evolucaoHistorica: true
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  if (selectedDistributor === "TODOS") {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center h-[60vh] text-center p-12 bg-white rounded-[3rem] border-4 border-dashed border-gray-100"
      >
        <div className="p-8 bg-blue-50 rounded-full mb-8">
          <BarChart3 className="w-16 h-16 text-brand-primary" />
        </div>
        <h2 className="text-3xl font-black text-gray-900 mb-3 tracking-tight">Visão Consolidada</h2>
        <p className="text-gray-500 max-w-md font-medium leading-relaxed">Para ver o detalhamento das tabelas de Sell-Out, selecione um distribuidor específico no menu superior.</p>
      </motion.div>
    );
  }

  if (!data) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center h-[60vh] text-center p-12 bg-white rounded-[3rem] border-4 border-dashed border-gray-100"
      >
        <div className="p-8 bg-gray-50 rounded-full mb-8">
          <TrendingDown className="w-16 h-16 text-gray-200" />
        </div>
        <h2 className="text-3xl font-black text-gray-900 mb-3 tracking-tight">Nenhum dado de Sell-Out</h2>
        <p className="text-gray-500 max-w-md font-medium leading-relaxed">Importe a planilha gerencial na aba "Importar Dados" para visualizar as análises detalhadas de Sell-Out para {selectedDistributor}.</p>
      </motion.div>
    );
  }

  const getRelevantData = () => {
    if (filterMode === "MES") {
      return {
        months: [selectedMonth],
        year: selectedYear
      };
    }
    if (filterMode === "ANO") {
      return {
        months: MONTH_KEYS,
        year: selectedYear
      };
    }
    if (filterMode === "ULTIMO_TRI") {
      return {
        months: ["out", "nov", "dez"] as (keyof MonthlyData)[],
        year: "2025" as Year
      };
    }
    return { months: [selectedMonth], year: selectedYear };
  };

  const { months: relevantMonths, year: targetYear } = getRelevantData();

  const calculateMoM = (currentData: MonthlyData) => {
    const mom: MonthlyData = createEmptyMonthlyData();
    MONTH_KEYS.forEach((m, i) => {
      const currentVal = currentData[m] || 0;
      let prevVal = 0;
      if (i === 0) {
        // Jan vs Dec of prev year
        // This is tricky because we don't always have the prev year in the same object
        // But for simplicity, let's just look at the current year's sequence if possible
        // or just return 0 if it's the first month of the dataset.
        mom[m] = 0;
      } else {
        prevVal = currentData[MONTH_KEYS[i - 1]] || 0;
        if (prevVal !== 0) {
          mom[m] = (currentVal - prevVal) / prevVal;
        }
      }
    });
    return mom;
  };
  
  const getFilteredValue = (monthlyData: MonthlyData) => {
    if (!monthlyData) return 0;
    return relevantMonths.reduce((acc, m) => acc + (monthlyData[m] || 0), 0);
  };

  const getPrevMonthValue = (years: Record<Year, MonthlyData>) => {
    if (!years || filterMode !== "MES") return 0;
    const currentIndex = MONTH_KEYS.indexOf(selectedMonth);
    
    if (currentIndex === 0) {
      const prevYear = (parseInt(selectedYear) - 1).toString() as Year;
      return years[prevYear]?.dez || 0;
    }
    
    return years[selectedYear as Year]?.[MONTH_KEYS[currentIndex - 1]] || 0;
  };

  const calculateTrend = (current: number, previous: number) => {
    if (previous === 0) return undefined;
    const diff = ((current - previous) / previous) * 100;
    return {
      value: `${Math.abs(diff).toFixed(1)}%`,
      isUp: diff >= 0
    };
  };

  // Safety checks for category data
  const faturamentoPorCategoria = data.faturamentoPorCategoria || {};
  const coberturaPorCategoria = data.coberturaPorCategoria || {};

  const faturamentoPieData = Object.entries(faturamentoPorCategoria).map(([name, years]) => {
    if (!years || !years[targetYear]) return { name, value: 0 };
    return {
      name,
      value: getFilteredValue(years[targetYear])
    };
  }).filter(item => item.value > 0);

  const coberturaPieData = Object.entries(coberturaPorCategoria).map(([name, years]) => {
    if (!years || !years[targetYear]) return { name, value: 0 };
    return {
      name,
      value: getFilteredValue(years[targetYear])
    };
  }).filter(item => item.value > 0);

  const getMonthLabel = (m: Month) => MONTH_LABELS[MONTH_KEYS.indexOf(m)];

  const periodLabel = filterMode === "MES" 
    ? `${getMonthLabel(selectedMonth)} ${selectedYear}`
    : filterMode === "ANO"
      ? `Ano ${selectedYear}`
      : "Último Trimestre (Out-Dez 2025)";

  return (
    <div className="space-y-16 pb-20">
      <div className="flex items-center justify-between bg-blue-50/50 p-6 rounded-3xl border border-blue-100">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-600/20">
            <Calendar className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-0.5">Período de Análise</p>
            <h3 className="text-xl font-black text-blue-900 tracking-tight">{periodLabel}</h3>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-0.5">Distribuidor</p>
          <h3 className="text-xl font-black text-blue-900 tracking-tight">{selectedDistributor}</h3>
        </div>
      </div>

      {/* Volume de Compras Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="space-y-6"
      >
        <SectionHeader 
          icon={BarChart3} 
          title="Volume de Compras (Fd/Cx)" 
          color="text-blue-600"
          tooltip="Quantidade física de produtos comprados pelo distribuidor, organizada por ano e mês."
          isExpanded={expandedSections.volumeCompras}
          onToggle={() => toggleSection("volumeCompras")}
        />
        {expandedSections.volumeCompras && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
                    <th className="px-8 py-5 border-r border-gray-100 w-48">Ano / Mês</th>
                    {MONTH_LABELS.map(m => <th key={m} className="px-4 py-5 text-center">{m}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <TableRow label="2024" data={data.volumeCompras?.["2024"] || createEmptyMonthlyData()} />
                  <TableRow label="MoM % (2024)" data={calculateMoM(data.volumeCompras?.["2024"] || createEmptyMonthlyData())} isPercentage />
                  <TableRow label="2025" data={data.volumeCompras?.["2025"] || createEmptyMonthlyData()} />
                  <TableRow label="MoM % (2025)" data={calculateMoM(data.volumeCompras?.["2025"] || createEmptyMonthlyData())} isPercentage />
                  <TableRow label="2026" data={data.volumeCompras?.["2026"] || createEmptyMonthlyData()} />
                  <TableRow label="MoM % (2026)" data={calculateMoM(data.volumeCompras?.["2026"] || createEmptyMonthlyData())} isPercentage />
                  <TableRow label="YoY %" data={data.volumeCompras?.yoy || createEmptyMonthlyData()} isPercentage />
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </motion.section>

      {/* Volume de Faturamento Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="space-y-6"
      >
        <SectionHeader 
          icon={PieChartIcon} 
          title="Volume de Faturamento (R$)" 
          color="text-emerald-600"
          tooltip="Valor monetário total faturado pelo distribuidor nas vendas para o varejo."
          isExpanded={expandedSections.volumeFaturamento}
          onToggle={() => toggleSection("volumeFaturamento")}
        />
        {expandedSections.volumeFaturamento && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
                      <th className="px-8 py-5 border-r border-gray-100 w-48">Ano / Mês</th>
                      {MONTH_LABELS.map(m => <th key={m} className="px-4 py-5 text-center">{m}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    <TableRow label="2024" data={data.volumeFaturamento?.["2024"] || createEmptyMonthlyData()} isCurrency />
                    <TableRow label="MoM % (2024)" data={calculateMoM(data.volumeFaturamento?.["2024"] || createEmptyMonthlyData())} isPercentage />
                    <TableRow label="2025" data={data.volumeFaturamento?.["2025"] || createEmptyMonthlyData()} isCurrency />
                    <TableRow label="MoM % (2025)" data={calculateMoM(data.volumeFaturamento?.["2025"] || createEmptyMonthlyData())} isPercentage />
                    <TableRow label="2026" data={data.volumeFaturamento?.["2026"] || createEmptyMonthlyData()} isCurrency />
                    <TableRow label="MoM % (2026)" data={calculateMoM(data.volumeFaturamento?.["2026"] || createEmptyMonthlyData())} isPercentage />
                    <TableRow label="YoY %" data={data.volumeFaturamento?.yoy || createEmptyMonthlyData()} isPercentage />
                  </tbody>
                </table>
              </div>
            </div>
            <CategoryPieChart 
              data={faturamentoPieData} 
              title={`Distribuição de Faturamento por Categoria - ${periodLabel}`} 
            />
          </motion.div>
        )}
      </motion.section>

      {/* Cobertura Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="space-y-6"
      >
        <SectionHeader 
          icon={Users} 
          title="Cobertura (PDVs Positivados)" 
          color="text-violet-600"
          tooltip="Número de pontos de venda (PDVs) que realizaram pelo menos uma compra no período."
          isExpanded={expandedSections.cobertura}
          onToggle={() => toggleSection("cobertura")}
        />
        {expandedSections.cobertura && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
                      <th className="px-8 py-5 border-r border-gray-100 w-48">Ano / Mês</th>
                      {MONTH_LABELS.map(m => <th key={m} className="px-4 py-5 text-center">{m}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    <TableRow label="Base Ativa" data={data.cobertura?.baseAtiva || createEmptyMonthlyData()} />
                    <TableRow label="2024" data={data.cobertura?.["2024"] || createEmptyMonthlyData()} />
                    <TableRow label="MoM % (2024)" data={calculateMoM(data.cobertura?.["2024"] || createEmptyMonthlyData())} isPercentage />
                    <TableRow label="2025" data={data.cobertura?.["2025"] || createEmptyMonthlyData()} />
                    <TableRow label="MoM % (2025)" data={calculateMoM(data.cobertura?.["2025"] || createEmptyMonthlyData())} isPercentage />
                    <TableRow label="2026" data={data.cobertura?.["2026"] || createEmptyMonthlyData()} />
                    <TableRow label="MoM % (2026)" data={calculateMoM(data.cobertura?.["2026"] || createEmptyMonthlyData())} isPercentage />
                    <TableRow label="YoY %" data={data.cobertura?.yoy || createEmptyMonthlyData()} isPercentage />
                    <TableRow label="% Cob. / Base" data={data.cobertura?.percentCobBaseAtiva || createEmptyMonthlyData()} isPercentage />
                  </tbody>
                </table>
              </div>
            </div>
            <CategoryPieChart 
              data={coberturaPieData} 
              title={`Distribuição de Cobertura por Categoria - ${periodLabel}`} 
              isCurrency={false}
            />
          </motion.div>
        )}
      </motion.section>

      {/* Faturamento por Categoria Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="space-y-8"
      >
        <SectionHeader 
          icon={BarChart3} 
          title="Faturamento por Categoria (2026)" 
          color="text-amber-600"
          tooltip="Distribuição do faturamento entre as diferentes categorias de produtos no ano de 2026."
          isExpanded={expandedSections.faturamentoCategoria}
          onToggle={() => toggleSection("faturamentoCategoria")}
        />
        
        {expandedSections.faturamentoCategoria && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {Object.entries(faturamentoPorCategoria).map(([cat, years]) => {
              const currentYearData = years && years[targetYear] ? years[targetYear] : createEmptyMonthlyData();
              const currentPeriodValue = getFilteredValue(currentYearData);
              const prevPeriodValue = getPrevMonthValue(years as Record<Year, MonthlyData>);
              const trend = calculateTrend(currentPeriodValue, prevPeriodValue);
              
              if (currentPeriodValue === 0) return null;

              return (
                <motion.div 
                  key={cat} 
                  whileHover={{ y: -5 }}
                  className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 flex flex-col justify-between group/card relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 -mr-6 -mt-6 bg-amber-50 rounded-full opacity-0 group-hover/card:opacity-100 transition-opacity duration-500" />
                  
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6">
                      <span className="px-4 py-1.5 bg-gray-100 text-gray-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-gray-200/50">
                        {cat}
                      </span>
                      {trend && (
                        <div className={cn(
                          "flex items-center gap-1 px-2 py-1 rounded-lg text-[9px] font-black",
                          trend.isUp ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                        )}>
                          {trend.isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                          {trend.value}
                        </div>
                      )}
                    </div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] mb-2">
                      {periodLabel}
                    </p>
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight font-mono">{formatCurrency(currentPeriodValue)}</h3>
                    {prevPeriodValue > 0 && (
                      <p className="text-[10px] font-bold text-gray-400 mt-1">
                        Anterior: <span className="text-gray-500">{formatCurrency(prevPeriodValue)}</span>
                      </p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </motion.section>

      {/* Cobertura por Categoria Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="space-y-8"
      >
        <SectionHeader 
          icon={Users} 
          title="Cobertura por Categoria (2026)" 
          color="text-violet-600"
          tooltip="Distribuição da cobertura (PDVs positivados) entre as diferentes categorias de produtos no ano de 2026."
          isExpanded={expandedSections.coberturaCategoria}
          onToggle={() => toggleSection("coberturaCategoria")}
        />
        
        {expandedSections.coberturaCategoria && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {Object.entries(coberturaPorCategoria).map(([cat, years]) => {
              const currentYearData = years && years[targetYear] ? years[targetYear] : createEmptyMonthlyData();
              const currentPeriodValue = getFilteredValue(currentYearData);
              const prevPeriodValue = getPrevMonthValue(years as Record<Year, MonthlyData>);
              const trend = calculateTrend(currentPeriodValue, prevPeriodValue);
              
              if (currentPeriodValue === 0) return null;

              return (
                <motion.div 
                  key={cat} 
                  whileHover={{ y: -5 }}
                  className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 flex flex-col justify-between group/card relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 -mr-6 -mt-6 bg-violet-50 rounded-full opacity-0 group-hover/card:opacity-100 transition-opacity duration-500" />
                  
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6">
                      <span className="px-4 py-1.5 bg-gray-100 text-gray-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-gray-200/50">
                        {cat}
                      </span>
                      {trend && (
                        <div className={cn(
                          "flex items-center gap-1 px-2 py-1 rounded-lg text-[9px] font-black",
                          trend.isUp ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                        )}>
                          {trend.isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                          {trend.value}
                        </div>
                      )}
                    </div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] mb-2">
                      {periodLabel}
                    </p>
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight font-mono">{formatNumber(currentPeriodValue)} PDVs</h3>
                    {prevPeriodValue > 0 && (
                      <p className="text-[10px] font-bold text-gray-400 mt-1">
                        Anterior: <span className="text-gray-500">{formatNumber(prevPeriodValue)} PDVs</span>
                      </p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </motion.section>

      {/* Evolução Histórica Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="space-y-8"
      >
        <SectionHeader 
          icon={TrendingDown} 
          title="Evolução Histórica (3 Anos)" 
          color="text-brand-primary"
          tooltip="Evolução mensal de Faturamento e Cobertura nos últimos 3 anos para a categoria selecionada."
          isExpanded={expandedSections.evolucaoHistorica}
          onToggle={() => toggleSection("evolucaoHistorica")}
        />

        {expandedSections.evolucaoHistorica && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100 space-y-8"
          >
            <div className="flex flex-wrap items-center gap-4 mb-8">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Selecionar Categoria:</p>
              <div className="flex flex-wrap gap-2">
                {Object.keys(faturamentoPorCategoria).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat as Category)}
                    className={cn(
                      "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border",
                      selectedCategory === cat
                        ? "bg-brand-primary border-brand-primary text-white shadow-lg shadow-blue-500/20"
                        : "bg-gray-50 border-gray-200 text-gray-400 hover:border-gray-300"
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {selectedCategory && faturamentoPorCategoria[selectedCategory as Category] && (
              <div className="h-[450px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={(() => {
                      const years: Year[] = ["2024", "2025", "2026"];
                      const chartData: any[] = [];
                      
                      years.forEach(year => {
                        const fatYear = faturamentoPorCategoria[selectedCategory as Category][year] || createEmptyMonthlyData();
                        const cobYear = coberturaPorCategoria[selectedCategory as Category][year] || createEmptyMonthlyData();
                        
                        MONTH_KEYS.forEach((month, idx) => {
                          chartData.push({
                            name: `${MONTH_LABELS[idx]} ${year.slice(2)}`,
                            faturamento: fatYear[month] || 0,
                            cobertura: cobYear[month] || 0,
                            year
                          });
                        });
                      });
                      return chartData;
                    })()}
                    margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
                      interval={2}
                    />
                    <YAxis 
                      yAxisId="left"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
                      tickFormatter={(value) => `R$ ${formatNumber(value / 1000)}k`}
                    />
                    <YAxis 
                      yAxisId="right" 
                      orientation="right"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
                      tickFormatter={(value) => `${value} PDVs`}
                    />
                    <RechartsTooltip 
                      contentStyle={{ 
                        borderRadius: '1.5rem', 
                        border: 'none', 
                        boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                        padding: '1.5rem'
                      }}
                      formatter={(value: number, name: string) => [
                        name === "faturamento" ? formatCurrency(value) : `${formatNumber(value)} PDVs`,
                        name === "faturamento" ? "Faturamento" : "Cobertura"
                      ]}
                    />
                    <Legend 
                      verticalAlign="top" 
                      align="right" 
                      iconType="circle"
                      wrapperStyle={{ paddingBottom: '2rem' }}
                    />
                    <Area
                      yAxisId="left"
                      type="monotone"
                      dataKey="faturamento"
                      name="faturamento"
                      stroke="#2563eb"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorFat)"
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="cobertura"
                      name="cobertura"
                      stroke="#8b5cf6"
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#8b5cf6', strokeWidth: 2, stroke: '#fff' }}
                      activeDot={{ r: 6, strokeWidth: 0 }}
                    />
                    <defs>
                      <linearGradient id="colorFat" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            )}
          </motion.div>
        )}
      </motion.section>
    </div>
  );
}
