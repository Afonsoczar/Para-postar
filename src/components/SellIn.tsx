import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Plus, 
  Trash2, 
  Search, 
  Filter, 
  Download,
  ShoppingBag,
  Package,
  Calendar as CalendarIcon,
  X,
  Info,
  Edit2,
  RefreshCw,
  CheckCircle2
} from "lucide-react";
import { formatCurrency, formatNumber, cn } from "../lib/utils";
import { Category, SellInOrder, Distributor, FilterMode, Year, Month } from "../types";
import { CAMIL_PORTFOLIO, PortfolioItem } from "../constants/portfolio";
import { fetchOnlinePortfolio } from "../services/portfolioService";

const CATEGORIES: Category[] = [
  "AÇÚCAR", "ADOÇANTE", "BISCOITOS", "CAFÉS", "MASSAS", "GRÃOS", "PESCADO", "TEMPEROS e MOLHOS", "MISTURAS", "AZEITE"
];

interface SellInProps {
  orders: SellInOrder[];
  onAddOrder: (order: Omit<SellInOrder, "id">, distributor?: Distributor) => void;
  onUpdateOrder: (order: SellInOrder) => void;
  onDeleteOrder: (id: string) => void;
  selectedDistributor: Distributor | "TODOS";
  distributors: Distributor[];
  filterMode: FilterMode;
  selectedYear: Year;
  selectedMonth: Month;
}

const StatCard = ({ title, value, icon: Icon, color, tooltip, trend, prevValue }: { title: string, value: string | number, icon: any, color: string, tooltip: string, trend?: { value: string; isUp: boolean }, prevValue?: string }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 flex items-center gap-5 relative group/card"
  >
    <div className="absolute inset-0 rounded-[2.5rem] overflow-hidden pointer-events-none">
      <div className={cn("absolute top-0 right-0 w-32 h-32 -mr-8 -mt-8 opacity-[0.03] transition-transform duration-700 group-hover/card:scale-110", color)}>
        <Icon className="w-full h-full" />
      </div>
    </div>
    
    <div className={cn("p-4 rounded-2xl shrink-0 shadow-inner relative z-10", color.replace('text-', 'bg-').replace('600', '100'), color)}>
      <Icon className="w-8 h-8" />
    </div>
    
    <div className="relative z-10 min-w-0 flex-1">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-1.5 group relative">
          <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.15em] mb-1 truncate">{title}</p>
          <Info className="w-3 h-3 text-gray-300 cursor-help hover:text-gray-400 transition-colors" />
          
          {/* Tooltip */}
          <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 px-4 py-2.5 bg-gray-900 text-white text-[10px] font-bold rounded-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all w-56 text-center z-[9999] shadow-2xl border border-gray-800 pointer-events-none leading-relaxed translate-y-2 group-hover:translate-y-0">
            {tooltip}
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-[6px] border-transparent border-t-gray-900" />
          </div>
        </div>

        {trend && (
          <div className={cn(
            "flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black tracking-tighter",
            trend.isUp ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
          )}>
            {trend.isUp ? "↑" : "↓"} {trend.value}
          </div>
        )}
      </div>
      <h3 className="text-xl font-black text-gray-900 tracking-tight font-mono break-all" title={String(value)}>{value}</h3>
      {prevValue && (
        <p className="text-[9px] font-bold text-gray-400 mt-1">
          Anterior: <span className="text-gray-500">{prevValue}</span>
        </p>
      )}
    </div>
  </motion.div>
);

const normalize = (str: string) => 
  str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function SellIn({ 
  orders, 
  onAddOrder, 
  onUpdateOrder, 
  onDeleteOrder, 
  selectedDistributor, 
  distributors, 
  filterMode,
  selectedYear,
  selectedMonth
}: SellInProps) {
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category | "">("");
  const [onlinePortfolio, setOnlinePortfolio] = useState<PortfolioItem[] | null>(null);
  const [isLoadingPortfolio, setIsLoadingPortfolio] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<PortfolioItem | null>(null);
  const [unitPrice, setUnitPrice] = useState<number>(0);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [targetDistributor, setTargetDistributor] = useState<Distributor | "">(
    selectedDistributor === "TODOS" ? "" : selectedDistributor
  );
  const [newOrder, setNewOrder] = useState<Omit<SellInOrder, "id">>({
    date: new Date().toISOString().split("T")[0],
    category: "BISCOITOS",
    value: 0,
    volume: 0
  });
  const searchInputRef = useRef<HTMLInputElement>(null);

  const currentPortfolio = onlinePortfolio || CAMIL_PORTFOLIO;

  useEffect(() => {
    if (showModal) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
      setTargetDistributor(selectedDistributor === "TODOS" ? "" : selectedDistributor);
    }
  }, [showModal, selectedDistributor]);

  const handleSyncPortfolio = async () => {
    setIsLoadingPortfolio(true);
    try {
      const data = await fetchOnlinePortfolio();
      if (data.length > 0) {
        setOnlinePortfolio(data);
        const msg = `${data.length} produtos sincronizados com sucesso!`;
        setSyncStatus(msg);
        setTimeout(() => setSyncStatus(null), 5000);
      } else {
        alert("Nenhum produto encontrado na planilha.");
      }
    } catch (error) {
      alert("Erro ao carregar portfólio online. Verifique sua conexão.");
    } finally {
      setIsLoadingPortfolio(false);
    }
  };

  const isSameCategory = (cat1: string, cat2: string) => {
    const n1 = normalize(cat1);
    const n2 = normalize(cat2);
    if (n1 === n2) return true;
    
    // Handle common singular/plural variations and naming differences
    const variations: Record<string, string[]> = {
      "cafe": ["cafes", "cafe", "cafeteria"],
      "cafes": ["cafe", "cafes", "cafeteria"],
      "pescado": ["pescados", "pescado", "peixe", "atun", "sardinha"],
      "pescados": ["pescado", "pescados", "peixe", "atun", "sardinha"],
      "grao": ["graos", "grao", "arroz", "feijao"],
      "graos": ["grao", "graos", "arroz", "feijao"],
      "massa": ["massas", "massa", "macarrao"],
      "massas": ["massa", "massas", "macarrao"],
      "biscoito": ["biscoitos", "biscoito", "bolacha", "bolachas"],
      "biscoitos": ["biscoito", "biscoitos", "bolacha", "bolachas"],
      "mistura": ["misturas", "mistura", "pre-mistura"],
      "misturas": ["mistura", "misturas", "pre-mistura"],
      "acucar": ["acucares", "acucar", "doce"],
      "acucares": ["acucar", "acucares", "doce"],
      "azeite": ["azeites", "azeite", "oleo"],
      "azeites": ["azeite", "azeites", "oleo"],
      "tempero": ["temperos", "tempero", "molho", "molhos", "condimento"],
      "temperos": ["tempero", "temperos", "molho", "molhos", "condimento"]
    };

    return variations[n1]?.includes(n2) || variations[n2]?.includes(n1) || 
           n1.includes(n2) || n2.includes(n1);
  };

  const portfolioResults = currentPortfolio.filter(p => {
    // Category filter first
    let matchesCategory = true;
    if (selectedCategory) {
      matchesCategory = isSameCategory(p.category, selectedCategory);
      
      // Special case for Azeite which might be a family under Temperos
      if (!matchesCategory && normalize(selectedCategory) === "azeite") {
        matchesCategory = normalize(p.family).includes("azeite");
      }
    }
    
    if (selectedCategory && !matchesCategory) return false;
    
    // Search filter
    if (productSearch.trim().length === 0) {
      // If no search term, show all products in category, or all products if no category
      return true;
    }
    
    const search = normalize(productSearch.trim());
    return normalize(p.name).includes(search) || 
           normalize(p.code).includes(search) ||
           normalize(p.category).includes(search) ||
           normalize(p.family).includes(search) ||
           isSameCategory(p.category, search);
  }).slice(0, 100);

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedProduct(null);
    setEditingOrderId(null);
    setUnitPrice(0);
    setProductSearch("");
    setSelectedCategory("");
    setNewOrder({
      date: new Date().toISOString().split("T")[0],
      category: "BISCOITOS",
      value: 0,
      volume: 0
    });
  };

  const handleEditOrder = (order: SellInOrder) => {
    setEditingOrderId(order.id);
    setNewOrder({
      date: order.date,
      category: order.category,
      family: order.family,
      productCode: order.productCode,
      productName: order.productName,
      unit: order.unit,
      value: order.value,
      volume: order.volume
    });
    
    // Try to find the product in portfolio to show the "Selected Product" card
    const foundProduct = currentPortfolio.find(p => p.code === order.productCode);
    if (foundProduct) {
      setSelectedProduct(foundProduct);
    }
    
    // Calculate unit price if possible
    if (order.volume > 0) {
      setUnitPrice(order.value / order.volume);
    } else {
      setUnitPrice(0);
    }
    
    setShowModal(true);
  };

  const handleSelectProduct = (p: PortfolioItem) => {
    setSelectedProduct(p);
    setNewOrder({
      ...newOrder,
      category: p.category,
      family: p.family,
      productCode: p.code,
      productName: p.name,
      unit: p.unit
    });
    setProductSearch("");
    setSelectedCategory("");
  };

  const handleCodeChange = (code: string) => {
    setNewOrder({ ...newOrder, productCode: code });
    
    // Auto-recognize product if code matches exactly
    const foundProduct = currentPortfolio.find(p => p.code === code);
    if (foundProduct) {
      setSelectedProduct(foundProduct);
      setNewOrder(prev => ({
        ...prev,
        productCode: code,
        category: foundProduct.category,
        family: foundProduct.family,
        productName: foundProduct.name,
        unit: foundProduct.unit
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const finalDistributor = selectedDistributor === "TODOS" ? targetDistributor : selectedDistributor;
    
    if (!editingOrderId && !finalDistributor) {
      alert("Por favor, selecione um distribuidor para adicionar o pedido.");
      return;
    }

    // Calculate total value based on unit price and volume
    const totalValue = (newOrder.volume || 0) * (unitPrice || 0);
    
    if (editingOrderId) {
      onUpdateOrder({
        ...newOrder,
        id: editingOrderId,
        value: totalValue
      } as SellInOrder);
      alert("Pedido atualizado com sucesso!");
    } else {
      const orderToSave = {
        ...newOrder,
        value: totalValue
      };
      onAddOrder(orderToSave, finalDistributor as Distributor);
      alert("Pedido salvo com sucesso!");
    }
    
    handleCloseModal();
  };

  const monthKeys: Month[] = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

  const timeFilteredOrders = orders.filter(order => {
    const orderDate = new Date(order.date);
    const orderMonth = monthKeys[orderDate.getMonth()];
    const orderYear = orderDate.getFullYear();
    
    if (filterMode === "MES") {
      return orderMonth === selectedMonth && orderYear === parseInt(selectedYear);
    } else if (filterMode === "ANO") {
      return orderYear === parseInt(selectedYear);
    } else if (filterMode === "ULTIMO_TRI") {
      // Last Quarter: Oct-Dec 2025
      return orderYear === 2025 && ["out", "nov", "dez"].includes(orderMonth);
    }
    return true;
  });

  const filteredOrders = timeFilteredOrders.filter(order => {
    const search = normalize(searchTerm);
    return normalize(order.category).includes(search) ||
           (order.productName && normalize(order.productName).includes(search)) ||
           (order.productCode && normalize(order.productCode).includes(search)) ||
           new Date(order.date).toLocaleDateString("pt-BR").includes(searchTerm);
  });

  const totalValue = timeFilteredOrders.reduce((acc, curr) => acc + curr.value, 0);
  const totalVolume = timeFilteredOrders.reduce((acc, curr) => acc + curr.volume, 0);
  const orderCount = timeFilteredOrders.length;

  const getPreviousPeriodOrders = () => {
    let prevMonth: Month;
    let prevYear: number;

    if (filterMode === "MES") {
      const currentIndex = monthKeys.indexOf(selectedMonth);
      if (currentIndex === 0) {
        prevMonth = "dez";
        prevYear = parseInt(selectedYear) - 1;
      } else {
        prevMonth = monthKeys[currentIndex - 1];
        prevYear = parseInt(selectedYear);
      }
      return orders.filter(o => {
        const d = new Date(o.date);
        return monthKeys[d.getMonth()] === prevMonth && d.getFullYear() === prevYear;
      });
    }

    if (filterMode === "ANO") {
      prevYear = parseInt(selectedYear) - 1;
      return orders.filter(o => new Date(o.date).getFullYear() === prevYear);
    }

    if (filterMode === "ULTIMO_TRI") {
      // Previous tri would be Jul-Sep 2025
      return orders.filter(o => {
        const d = new Date(o.date);
        return d.getFullYear() === 2025 && ["jul", "ago", "set"].includes(monthKeys[d.getMonth()]);
      });
    }

    return [];
  };

  const prevOrders = getPreviousPeriodOrders();
  const prevTotalValue = prevOrders.reduce((acc, curr) => acc + curr.value, 0);
  const prevTotalVolume = prevOrders.reduce((acc, curr) => acc + curr.volume, 0);
  const prevOrderCount = prevOrders.length;

  const calculateTrend = (current: number, previous: number) => {
    if (previous === 0) return undefined;
    const diff = ((current - previous) / previous) * 100;
    return {
      value: `${Math.abs(diff).toFixed(1)}%`,
      isUp: diff >= 0
    };
  };

  const valueTrend = calculateTrend(totalValue, prevTotalValue);
  const volumeTrend = calculateTrend(totalVolume, prevTotalVolume);
  const countTrend = calculateTrend(orderCount, prevOrderCount);

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-end gap-4">
        <div className="flex flex-col items-end gap-2">
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSyncPortfolio}
            disabled={isLoadingPortfolio}
            className={cn(
              "px-6 py-4 rounded-2xl font-black flex items-center justify-center gap-3 transition-all shadow-lg uppercase text-[10px] tracking-widest border",
              onlinePortfolio 
                ? "bg-emerald-50 border-emerald-200 text-emerald-600" 
                : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
            )}
          >
            {isLoadingPortfolio ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : onlinePortfolio ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            {isLoadingPortfolio ? "Carregando..." : onlinePortfolio ? "Portfólio Online Ativo" : "Sincronizar Portfólio Online"}
          </motion.button>
          {syncStatus && (
            <motion.p 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mr-2"
            >
              {syncStatus}
            </motion.p>
          )}
        </div>

        <motion.button 
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowModal(true)}
          className="bg-brand-primary text-white px-8 py-4 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/25 uppercase text-xs tracking-widest"
        >
          <Plus className="w-5 h-5" />
          Lançar Pedido Manual
        </motion.button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Total Faturado" 
          value={formatCurrency(totalValue)} 
          icon={ShoppingBag} 
          color="text-blue-600"
          tooltip={`Valor total dos pedidos faturados no período selecionado.`}
          trend={valueTrend}
          prevValue={prevTotalValue > 0 ? formatCurrency(prevTotalValue) : undefined}
        />
        <StatCard 
          title="Volume Total" 
          value={`${formatNumber(totalVolume)} un`} 
          icon={Package} 
          color="text-emerald-600"
          tooltip={`Volume total de produtos movimentados no período selecionado.`}
          trend={volumeTrend}
          prevValue={prevTotalVolume > 0 ? `${formatNumber(prevTotalVolume)} un` : undefined}
        />
        <StatCard 
          title="Total Pedidos" 
          value={orderCount} 
          icon={CalendarIcon} 
          color="text-amber-600"
          tooltip={`Quantidade total de pedidos realizados no período selecionado.`}
          trend={countTrend}
          prevValue={prevOrderCount > 0 ? formatNumber(prevOrderCount) : undefined}
        />
      </div>

      {/* Orders Table */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden"
      >
        <div className="p-8 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-xl font-black text-gray-900 tracking-tight">Histórico de Pedidos</h3>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="Buscar pedido..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-bold focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all w-full sm:w-64"
              />
            </div>
            <div className="flex items-center gap-2">
              <button className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors">
                <Filter className="w-4 h-4" />
              </button>
              <button className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors">
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
                <th className="px-8 py-5">Data</th>
                <th className="px-8 py-5">Produto</th>
                <th className="px-8 py-5">Categoria</th>
                <th className="px-8 py-5 text-right">Volume</th>
                <th className="px-8 py-5 text-right">Valor</th>
                <th className="px-8 py-5 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-300">
                      <ShoppingBag className="w-12 h-12 mb-4 opacity-20" />
                      <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Nenhum pedido encontrado</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-8 py-5 text-sm font-bold text-gray-500 font-mono">
                      {new Date(order.date).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="text-sm font-black text-gray-900 truncate max-w-[200px]" title={order.productName}>
                          {order.productName || "Produto Manual"}
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono">
                          {order.productCode || "---"}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="px-4 py-1.5 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-wider border border-blue-100/50">
                        {order.category}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-sm font-black text-gray-900 text-right font-mono">
                      {formatNumber(order.volume)} <span className="text-[10px] text-gray-400 font-sans uppercase">{order.unit || "un"}</span>
                    </td>
                    <td className="px-8 py-5 text-sm font-black text-gray-900 text-right font-mono">
                      {formatCurrency(order.value)}
                    </td>
                    <td className="px-8 py-5 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => handleEditOrder(order)}
                          className="p-3 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => onDeleteOrder(order.id)}
                          className="p-3 text-gray-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Modal Lançamento */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseModal}
              className="absolute inset-0 bg-gray-900/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[3rem] w-full max-w-lg overflow-hidden shadow-2xl relative z-10 border border-white/20"
            >
              <div className="bg-brand-primary p-10 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 -mr-20 -mt-20 bg-white/10 rounded-full blur-3xl" />
                <div className="relative z-10 flex items-center justify-between">
                  <div>
                    <h3 className="text-3xl font-black tracking-tight">
                      {editingOrderId ? "Editar Pedido" : "Novo Pedido"}
                    </h3>
                    <p className="text-blue-100 font-medium mt-1">
                      {editingOrderId ? "Atualize os dados do faturamento" : "Preencha os dados do faturamento de entrada"}
                    </p>
                  </div>
                  <button 
                    onClick={handleCloseModal}
                    className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="p-10 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
                {selectedDistributor === "TODOS" && (
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">0. Selecione o Distribuidor</label>
                    <select 
                      required
                      value={targetDistributor}
                      onChange={(e) => setTargetDistributor(e.target.value as Distributor)}
                      className="w-full px-5 py-4 bg-blue-50 border border-blue-100 rounded-2xl font-bold text-blue-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                    >
                      <option value="">Selecione um distribuidor...</option>
                      {distributors.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-2">
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">1. Escolha a Categoria</label>
                      <div className="flex flex-wrap gap-2">
                        {selectedCategory && (
                          <button
                            type="button"
                            onClick={() => setSelectedCategory("")}
                            className="px-4 py-2 rounded-xl text-[10px] font-black transition-all border uppercase tracking-wider bg-red-50 border-red-100 text-red-500 hover:bg-red-100"
                          >
                            Limpar Filtro
                          </button>
                        )}
                        {CATEGORIES.map(cat => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setSelectedCategory(cat === selectedCategory ? "" : cat)}
                            className={cn(
                              "px-4 py-2 rounded-xl text-[10px] font-black transition-all border uppercase tracking-wider",
                              selectedCategory === cat
                                ? "bg-brand-primary border-brand-primary text-white shadow-md"
                                : "bg-gray-50 border-gray-200 text-gray-400 hover:border-gray-300"
                            )}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">2. Busque ou Selecione o Produto</label>
                      <div className="relative">
                        <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input 
                          ref={searchInputRef}
                          type="text" 
                          placeholder={selectedCategory ? `Filtrando em ${selectedCategory}...` : "Nome ou Código do Produto..."} 
                          value={productSearch}
                          onChange={(e) => setProductSearch(e.target.value)}
                          className="w-full pl-12 pr-24 py-4 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-gray-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                          {onlinePortfolio && (
                            <span className="px-2 py-1 bg-emerald-100 text-emerald-600 text-[8px] font-black rounded-lg uppercase tracking-widest">Online</span>
                          )}
                          {productSearch && (
                            <button 
                              type="button"
                              onClick={() => setProductSearch("")}
                              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        {((productSearch.trim().length > 0 || selectedCategory) && !selectedProduct) && (
                          <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 z-[100] overflow-hidden">
                            <div className="px-4 py-2 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
                                  {selectedCategory || "Todos os Produtos"}
                                </span>
                                {selectedCategory && (
                                  <span className="w-1 h-1 bg-gray-300 rounded-full" />
                                )}
                                <span className="text-[9px] font-bold text-blue-500 uppercase tracking-widest">
                                  {currentPortfolio.length} no total
                                </span>
                              </div>
                              <span className="text-[9px] font-bold text-gray-400 bg-white px-2 py-0.5 rounded-full border border-gray-100">
                                {portfolioResults.length} {portfolioResults.length === 1 ? "encontrado" : "encontrados"}
                              </span>
                            </div>
                            <div className="max-h-72 overflow-y-auto custom-scrollbar">
                              {portfolioResults.length > 0 ? (
                                portfolioResults.map((p) => (
                                  <button
                                    key={p.code}
                                    type="button"
                                    onClick={() => handleSelectProduct(p)}
                                    className="w-full px-6 py-4 text-left hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0 flex flex-col"
                                  >
                                    <span className="text-sm font-black text-gray-900">{p.name}</span>
                                    <span className="text-[10px] text-gray-400 font-mono uppercase tracking-wider">{p.category} | {p.family} | {p.code}</span>
                                  </button>
                                ))
                              ) : (
                                <div className="p-8 text-center space-y-3">
                                  <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto">
                                    <Info className="w-6 h-6 text-gray-300" />
                                  </div>
                                  <div>
                                    <p className="text-xs font-black text-gray-900 uppercase tracking-widest">Nenhum produto encontrado</p>
                                    <p className="text-[10px] text-gray-400 mt-1 font-medium">
                                      {!onlinePortfolio 
                                        ? "Você está usando o portfólio offline." 
                                        : "Nenhum produto encontrado com este termo ou nesta categoria."}
                                    </p>
                                    {!onlinePortfolio && (
                                      <button
                                        type="button"
                                        onClick={handleSyncPortfolio}
                                        disabled={isLoadingPortfolio}
                                        className="mt-4 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-100 transition-all disabled:opacity-50"
                                      >
                                        {isLoadingPortfolio ? "Sincronizando..." : "Sincronizar Agora"}
                                      </button>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                {selectedProduct && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="p-6 bg-blue-50 rounded-3xl border border-blue-100 space-y-2"
                  >
                    <div className="flex justify-between items-start">
                      <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Produto Selecionado</p>
                      <button 
                        type="button" 
                        onClick={() => setSelectedProduct(null)}
                        className="text-blue-400 hover:text-blue-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <h4 className="text-sm font-black text-blue-900">{selectedProduct.name}</h4>
                    <div className="flex gap-4 text-[10px] font-bold text-blue-600 uppercase">
                      <span>{selectedProduct.category}</span>
                      <span>•</span>
                      <span>{selectedProduct.family}</span>
                      <span>•</span>
                      <span>{selectedProduct.unit}</span>
                    </div>
                  </motion.div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">Data do Pedido</label>
                    <div className="relative">
                      <CalendarIcon className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input 
                        type="date" 
                        required
                        value={newOrder.date}
                        onChange={(e) => setNewOrder({ ...newOrder, date: e.target.value })}
                        className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-gray-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">Código do Produto</label>
                    <input 
                      type="text" 
                      placeholder="Ex: 409003001"
                      value={newOrder.productCode || ""}
                      onChange={(e) => handleCodeChange(e.target.value)}
                      className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-gray-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-mono"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">Nome do Produto</label>
                  <input 
                    type="text" 
                    placeholder="Ex: AÇÚCAR CRISTAL..."
                    value={newOrder.productName || ""}
                    onChange={(e) => setNewOrder({ ...newOrder, productName: e.target.value })}
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-gray-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">Família</label>
                    <input 
                      type="text" 
                      placeholder="Ex: Cristal"
                      value={newOrder.family || ""}
                      onChange={(e) => setNewOrder({ ...newOrder, family: e.target.value })}
                      className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-gray-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">Unidade de Medida</label>
                    <input 
                      type="text" 
                      placeholder="Ex: KG"
                      value={newOrder.unit || ""}
                      onChange={(e) => setNewOrder({ ...newOrder, unit: e.target.value })}
                      className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-gray-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">Volume (unidades)</label>
                    <div className="relative">
                      <Package className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input 
                        type="number" 
                        required
                        min="0"
                        placeholder="0"
                        value={newOrder.volume || ""}
                        onChange={(e) => setNewOrder({ ...newOrder, volume: Number(e.target.value) })}
                        className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-gray-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">Preço Unitário (R$)</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">R$</span>
                      <input 
                        type="number" 
                        required
                        min="0"
                        step="0.01"
                        placeholder="0,00"
                        value={unitPrice || ""}
                        onChange={(e) => setUnitPrice(Number(e.target.value))}
                        className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-gray-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-mono"
                      />
                    </div>
                  </div>
                </div>

                {unitPrice > 0 && newOrder.volume > 0 && (
                  <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex justify-between items-center">
                    <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Total Previsto</span>
                    <span className="text-sm font-black text-emerald-700">{formatCurrency(unitPrice * newOrder.volume)}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={handleCloseModal}
                    className="flex-1 px-8 py-4 bg-gray-100 text-gray-600 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-gray-200 transition-all"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-8 py-4 bg-brand-primary text-white rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/25"
                  >
                    {editingOrderId ? "Atualizar Pedido" : "Salvar Pedido"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
