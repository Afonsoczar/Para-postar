import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Target, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  Plus, 
  Trash2,
  ChevronRight,
  Info,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import { cn, formatCurrency, formatNumber } from "../lib/utils";
import { DashboardState, Goal, Category, Distributor, Year, Month } from "../types";

interface MetasProps {
  state: DashboardState;
  onAddGoal: (goal: Omit<Goal, "id">) => void;
  onDeleteGoal: (id: string) => void;
}

export default function Metas({ state, onAddGoal, onDeleteGoal }: MetasProps) {
  const { distributors, selectedDistributor, selectedYear, selectedMonth } = state;
  const [isAdding, setIsAdding] = useState(false);
  const [newGoal, setNewGoal] = useState<Omit<Goal, "id">>({
    category: "AÇÚCAR",
    target: 0,
    current: 0,
    year: selectedYear,
    month: selectedMonth
  });

  const activeDistributors = selectedDistributor === "TODOS" 
    ? Object.keys(distributors) as Distributor[]
    : [selectedDistributor as Distributor];

  const allGoals = activeDistributors.flatMap(d => 
    distributors[d].goals.filter(g => g.year === selectedYear && g.month === selectedMonth)
  );

  const monthKeys: Month[] = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  
  const getPrevMonthYear = () => {
    const currentIndex = monthKeys.indexOf(selectedMonth);
    if (currentIndex === 0) return { m: "dez" as Month, y: (parseInt(selectedYear) - 1).toString() as Year };
    return { m: monthKeys[currentIndex - 1], y: selectedYear };
  };

  const prevMY = getPrevMonthYear();
  const prevGoals = activeDistributors.flatMap(d => 
    distributors[d].goals.filter(g => g.year === prevMY.y && g.month === prevMY.m)
  );

  const categories: Category[] = [
    "AÇÚCAR", "ADOÇANTE", "BISCOITOS", "CAFÉS", "MASSAS", "GRÃOS", "PESCADO", "TEMPEROS e MOLHOS", "MISTURAS", "AZEITE"
  ];

  const handleAdd = () => {
    if (newGoal.target <= 0) {
      alert("Por favor, insira um valor de meta válido.");
      return;
    }
    onAddGoal(newGoal);
    setIsAdding(false);
    setNewGoal({
      category: "AÇÚCAR",
      target: 0,
      current: 0,
      year: selectedYear,
      month: selectedMonth
    });
  };

  const getStatus = (current: number, target: number) => {
    const percent = (current / target) * 100;
    if (percent >= 100) return "exceeded";
    if (percent >= 90) return "near";
    return "normal";
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "exceeded":
        return {
          color: "text-emerald-600",
          bgColor: "bg-emerald-50",
          borderColor: "border-emerald-100",
          progressColor: "bg-emerald-500",
          icon: CheckCircle2,
          label: "Meta Superada"
        };
      case "near":
        return {
          color: "text-amber-600",
          bgColor: "bg-amber-50",
          borderColor: "border-amber-100",
          progressColor: "bg-amber-500",
          icon: AlertCircle,
          label: "Próximo da Meta"
        };
      default:
        return {
          color: "text-blue-600",
          bgColor: "bg-blue-50",
          borderColor: "border-blue-100",
          progressColor: "bg-blue-500",
          icon: Target,
          label: "Em Andamento"
        };
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Gestão de Metas</h2>
          <p className="text-slate-500 font-bold mt-1">Acompanhamento de objetivos por categoria - {selectedMonth.toUpperCase()} {selectedYear}</p>
        </div>
        {selectedDistributor !== "TODOS" && (
          <button 
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-6 py-3 bg-brand-primary text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:shadow-xl hover:shadow-blue-500/20 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            Nova Meta
          </button>
        )}
      </div>

      {isAdding && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Categoria</label>
              <select 
                value={newGoal.category}
                onChange={(e) => setNewGoal({...newGoal, category: e.target.value as Category})}
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
              >
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Valor da Meta (R$)</label>
              <input 
                type="number"
                value={newGoal.target || ""}
                onChange={(e) => setNewGoal({...newGoal, target: parseFloat(e.target.value) || 0})}
                placeholder="0,00"
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
              />
            </div>
          </div>
          <div className="flex justify-end gap-4">
            <button 
              onClick={() => setIsAdding(false)}
              className="px-6 py-3 text-slate-400 font-black text-xs uppercase tracking-widest hover:text-slate-600 transition-colors"
            >
              Cancelar
            </button>
            <button 
              onClick={handleAdd}
              className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:shadow-xl transition-all active:scale-95"
            >
              Salvar Meta
            </button>
          </div>
        </motion.div>
      )}

      {allGoals.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[3rem] border-4 border-dashed border-slate-100 text-center">
          <div className="p-8 bg-slate-50 rounded-full mb-6">
            <Target className="w-16 h-16 text-slate-200" />
          </div>
          <h3 className="text-xl font-black text-slate-900 mb-2">Nenhuma meta definida</h3>
          <p className="text-slate-500 max-w-xs font-medium">Defina metas mensais para acompanhar o desempenho das categorias.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {allGoals.map((goal) => {
            const status = getStatus(goal.current, goal.target);
            const config = getStatusConfig(status);
            const percent = Math.min((goal.current / goal.target) * 100, 100);
            const StatusIcon = config.icon;

            // Find previous goal for this category
            const prevGoal = prevGoals.find(pg => pg.category === goal.category);
            const prevPercent = prevGoal ? (prevGoal.current / prevGoal.target) * 100 : 0;
            const diff = (goal.current / goal.target * 100) - prevPercent;
            const trend = prevGoal ? {
              value: `${Math.abs(diff).toFixed(1)}%`,
              isUp: diff >= 0
            } : null;

            return (
              <motion.div 
                key={goal.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm group hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-500 relative overflow-hidden"
              >
                <div className={cn("absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 rounded-full opacity-10 transition-transform group-hover:scale-150 duration-700", config.progressColor)} />
                
                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-8">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-[9px] font-black uppercase tracking-widest border border-slate-200/50">
                          {goal.category}
                        </span>
                        <div className={cn("flex items-center gap-1.5 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border", config.bgColor, config.color, config.borderColor)}>
                          <StatusIcon className="w-3 h-3" />
                          {config.label}
                        </div>
                        {trend && (
                          <div className={cn(
                            "flex items-center gap-1 px-2 py-1 rounded-lg text-[9px] font-black",
                            trend.isUp ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                          )}>
                            {trend.isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                            {trend.value} MoM
                          </div>
                        )}
                      </div>
                      <h3 className="text-2xl font-black text-slate-900 tracking-tight mt-2">
                        {goal.category}
                      </h3>
                    </div>
                    <button 
                      onClick={() => onDeleteGoal(goal.id)}
                      className="p-3 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-all"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-8">
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Realizado</p>
                        <p className="text-xl font-black text-slate-900 font-mono">{formatCurrency(goal.current)}</p>
                        {prevGoal && (
                          <p className="text-[9px] font-bold text-slate-400 mt-1">Anterior: <span className="text-slate-500">{formatCurrency(prevGoal.current)}</span></p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Meta</p>
                        <p className="text-xl font-black text-slate-900 font-mono">{formatCurrency(goal.target)}</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-end">
                        <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Atingimento</p>
                        <p className={cn("text-lg font-black font-mono", config.color)}>{(goal.current / goal.target * 100).toFixed(1)}%</p>
                      </div>
                      <div className="h-4 bg-slate-100 rounded-full overflow-hidden p-1 border border-slate-200/50">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${percent}%` }}
                          transition={{ duration: 1.5, ease: "easeOut" }}
                          className={cn("h-full rounded-full shadow-sm", config.progressColor)}
                        />
                      </div>
                    </div>

                    {status === "near" && (
                      <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-100 rounded-2xl">
                        <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                        <p className="text-xs font-bold text-amber-900 leading-relaxed">
                          Atenção: Esta meta está a apenas <span className="font-black">{(100 - (goal.current/goal.target*100)).toFixed(1)}%</span> de ser atingida.
                        </p>
                      </div>
                    )}

                    {status === "exceeded" && (
                      <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        <p className="text-xs font-bold text-emerald-900 leading-relaxed">
                          Parabéns! A meta foi superada em <span className="font-black">{( (goal.current/goal.target*100) - 100).toFixed(1)}%</span>.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
