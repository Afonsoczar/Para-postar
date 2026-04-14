import React, { useState } from "react";
import { 
  LayoutDashboard, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Target, 
  Upload, 
  Calculator,
  ChevronRight,
  ChevronDown,
  LogOut,
  MapPin,
  FileDown
} from "lucide-react";
import { cn } from "../lib/utils";
import PriceCalculator from "./PriceCalculator";
import { Distributor, FilterMode, Year, Month } from "../types";

interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  tooltip: string;
  active?: boolean;
  onClick: () => void;
}

const SidebarItem = ({ icon: Icon, label, tooltip, active, onClick }: SidebarItemProps) => (
  <div className="relative group w-full">
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden",
        active 
          ? "bg-brand-primary text-white shadow-lg shadow-blue-500/20" 
          : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
      )}
    >
      <Icon className={cn("w-5 h-5 transition-transform duration-300 group-hover:scale-110", active ? "text-white" : "group-hover:text-white")} />
      <span className="font-semibold text-sm tracking-tight">{label}</span>
      {active && (
        <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/30 rounded-l-full" />
      )}
    </button>
    
    {/* Tooltip - Adjusted to be more visible and avoid clipping where possible */}
    <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-slate-900 text-white text-[11px] font-bold rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-[100] shadow-2xl border border-slate-700 pointer-events-none translate-x-2 group-hover:translate-x-0">
      {tooltip}
      <div className="absolute right-full top-1/2 -translate-y-1/2 border-[6px] border-transparent border-r-slate-900" />
    </div>
  </div>
);

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedDistributor: Distributor | "TODOS";
  onDistributorChange: (distributor: Distributor | "TODOS") => void;
  filterMode: FilterMode;
  onFilterModeChange: (mode: FilterMode) => void;
  selectedYear: Year;
  onYearChange: (year: Year) => void;
  selectedMonth: Month;
  onMonthChange: (month: Month) => void;
}

export default function Layout({ 
  children, 
  activeTab, 
  setActiveTab, 
  selectedDistributor, 
  onDistributorChange,
  filterMode,
  onFilterModeChange,
  selectedYear,
  onYearChange,
  selectedMonth,
  onMonthChange
}: LayoutProps) {
  const [isCalcOpen, setIsCalcOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden font-sans relative">
      {/* Floating Calculator Component */}
      <PriceCalculator isOpen={isCalcOpen} onClose={() => setIsCalcOpen(false)} />

      {/* Sidebar */}
      <aside className="w-64 bg-[#001B3D] text-white flex flex-col shrink-0 border-r border-white/5">
        {/* User Profile Section */}
        <div className="p-6 flex flex-col items-center text-center">
          <div className="relative mb-3">
            <div className="w-24 h-24 rounded-full border-4 border-[#0047AB] p-1 bg-[#0047AB] overflow-hidden shadow-2xl">
              <img 
                src="https://paineldeacompanhamentoexcamil.vercel.app/images/afonso-profile.png" 
                alt="Afonso Cezar" 
                className="w-full h-full rounded-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
          <h2 className="font-bold text-lg tracking-tight text-white mb-0.5">Afonso Cezar</h2>
          <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Executivo de Vendas</p>
          <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">AL/SE</p>
        </div>

        <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto no-scrollbar">
          <div className="px-4 mb-2">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Menu Principal</p>
          </div>
          <SidebarItem 
            icon={LayoutDashboard} 
            label="Dashboard" 
            tooltip="Visão geral dos principais indicadores de performance"
            active={activeTab === "dashboard"} 
            onClick={() => setActiveTab("dashboard")} 
          />
          <SidebarItem 
            icon={TrendingUp} 
            label="Sell-In (Puxada)" 
            tooltip="Gestão de pedidos e compras realizadas pelo distribuidor"
            active={activeTab === "sell-in"} 
            onClick={() => setActiveTab("sell-in")} 
          />
          <SidebarItem 
            icon={TrendingDown} 
            label="Sell-Out" 
            tooltip="Análise de vendas do distribuidor para o varejo"
            active={activeTab === "sell-out"} 
            onClick={() => setActiveTab("sell-out")} 
          />
          <SidebarItem 
            icon={Wallet} 
            label="Conta Corrente" 
            tooltip="Acompanhamento de saldos e verbas comerciais"
            active={activeTab === "conta-corrente"} 
            onClick={() => setActiveTab("conta-corrente")} 
          />
          <SidebarItem 
            icon={Target} 
            label="Metas" 
            tooltip="Acompanhamento de objetivos e metas de vendas"
            active={activeTab === "metas"} 
            onClick={() => setActiveTab("metas")} 
          />
          <SidebarItem 
            icon={FileDown} 
            label="Gerar Relatórios" 
            tooltip="Geração de relatórios detalhados em Excel e PDF"
            active={activeTab === "reports"} 
            onClick={() => setActiveTab("reports")} 
          />
          <SidebarItem 
            icon={Upload} 
            label="Importar Dados" 
            tooltip="Upload de planilhas de Sell-Out para atualização do sistema"
            active={activeTab === "import"} 
            onClick={() => setActiveTab("import")} 
          />
        </nav>

        {/* Floating Calculator Button */}
        <div className="px-4 py-2">
          <button 
            onClick={() => setIsCalcOpen(true)}
            className="flex items-center gap-3 w-full px-4 py-4 bg-amber-500/10 text-amber-500 rounded-2xl hover:bg-amber-500/20 transition-all group border border-amber-500/20"
          >
            <div className="p-2 bg-amber-500 rounded-xl shadow-lg shadow-amber-500/20 group-hover:scale-110 transition-transform">
              <Calculator className="w-4 h-4 text-white" />
            </div>
            <span className="font-black text-xs uppercase tracking-widest">Calculadora</span>
          </button>
        </div>

        <div className="p-6 border-t border-slate-800/50 bg-slate-900/30">
          <button className="flex items-center gap-3 text-slate-400 hover:text-white transition-all w-full px-4 py-3 rounded-xl hover:bg-red-500/10 hover:text-red-400 group">
            <LogOut className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
            <span className="text-sm font-bold tracking-tight">Sair do Sistema</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header - Centered Logo */}
        <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-center px-10 shrink-0 z-10 relative">
          <img 
            src="https://paineldeacompanhamentoexcamil.vercel.app/images/camil-logo.png" 
            alt="Camil" 
            className="h-10 object-contain"
            referrerPolicy="no-referrer"
          />
        </header>

        {/* Sub-Header with Title and Filters */}
        <div className="bg-white border-b border-slate-100 px-10 py-6 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {activeTab === "dashboard" ? "Dashboard" : 
               activeTab === "sell-in" ? "Sell-In (Puxada)" : 
               activeTab === "sell-out" ? "Sell-Out" : 
               activeTab === "conta-corrente" ? "Conta Corrente" : 
               activeTab === "metas" ? "Metas" : 
               activeTab === "reports" ? "Gerar Relatórios" : "Importar Dados"}
            </h1>
            <p className="text-sm text-slate-500 font-medium">
              {activeTab === "dashboard" ? "Visão geral dos seus distribuidores" : 
               activeTab === "reports" ? "Gere relatórios profissionais para apresentações" :
               "Acompanhamento de performance comercial em tempo real."}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Distributor Selector */}
            <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-full px-5 py-2.5 shadow-sm relative group hover:border-blue-500/30 transition-colors">
              <MapPin className="w-4 h-4 text-blue-600" />
              <select 
                value={selectedDistributor}
                onChange={(e) => onDistributorChange(e.target.value as Distributor | "TODOS")}
                className="bg-transparent text-sm font-bold text-slate-700 focus:outline-none cursor-pointer pr-2 appearance-none"
              >
                <option value="TODOS">Todos os Distribuidores</option>
                <option value="MAFRIO ALAGOAS">Mafrio Alagoas</option>
                <option value="AÇAI SERGIPE">Açai Sergipe</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </div>

            {/* Filter Mode Selector */}
            <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-full px-5 py-2.5 shadow-sm relative group hover:border-blue-500/30 transition-colors">
              <Target className="w-4 h-4 text-blue-600" />
              <select 
                value={filterMode}
                onChange={(e) => onFilterModeChange(e.target.value as FilterMode)}
                className="bg-transparent text-sm font-bold text-slate-700 focus:outline-none cursor-pointer pr-2 appearance-none"
              >
                <option value="MES">Mês</option>
                <option value="ANO">Ano</option>
                <option value="ULTIMO_TRI">Último Tri</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </div>

            {/* Year Selector (Visible in MES and ANO modes) */}
            {(filterMode === "MES" || filterMode === "ANO") && (
              <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-full px-5 py-2.5 shadow-sm relative group hover:border-blue-500/30 transition-colors">
                <Calculator className="w-4 h-4 text-blue-600" />
                <select 
                  value={selectedYear}
                  onChange={(e) => onYearChange(e.target.value as Year)}
                  className="bg-transparent text-sm font-bold text-slate-700 focus:outline-none cursor-pointer pr-2 appearance-none"
                >
                  <option value="2024">24</option>
                  <option value="2025">25</option>
                  <option value="2026">26</option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </div>
            )}

            {/* Month Selector (Visible only in MES mode) */}
            {filterMode === "MES" && (
              <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-full px-5 py-2.5 shadow-sm relative group hover:border-blue-500/30 transition-colors">
                <LayoutDashboard className="w-4 h-4 text-blue-600" />
                <select 
                  value={selectedMonth}
                  onChange={(e) => onMonthChange(e.target.value as Month)}
                  className="bg-transparent text-sm font-bold text-slate-700 focus:outline-none cursor-pointer pr-2 appearance-none"
                >
                  <option value="jan">Jan</option>
                  <option value="fev">Fev</option>
                  <option value="mar">Mar</option>
                  <option value="abr">Abr</option>
                  <option value="mai">Mai</option>
                  <option value="jun">Jun</option>
                  <option value="jul">Jul</option>
                  <option value="ago">Ago</option>
                  <option value="set">Set</option>
                  <option value="out">Out</option>
                  <option value="nov">Nov</option>
                  <option value="dez">Dez</option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </div>
            )}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
          {children}
        </div>
      </main>
    </div>
  );
}
