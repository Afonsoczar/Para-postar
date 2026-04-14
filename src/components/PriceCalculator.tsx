import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Calculator, X, RotateCcw, ChevronUp, ChevronDown } from "lucide-react";
import { cn } from "../lib/utils";

type CalcMode = "unit" | "margin" | "markup" | "investment";

export default function PriceCalculator({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [mode, setMode] = useState<CalcMode>("unit");
  const [isMinimized, setIsMinimized] = useState(false);

  // Unit Mode State
  const [boxPrice, setBoxPrice] = useState<number>(0);
  const [unitsPerBox, setUnitsPerBox] = useState<number>(12);
  const [unitCost, setUnitCost] = useState<number>(0);
  const [sellingPrice, setSellingPrice] = useState<number>(0);

  // Margin Mode State
  const [marginCost, setMarginCost] = useState<number>(0);
  const [desiredMargin, setDesiredMargin] = useState<number>(30);
  const [marginResult, setMarginResult] = useState<number>(0);

  // Markup Mode State
  const [markupCost, setMarkupCost] = useState<number>(0);
  const [desiredMarkup, setDesiredMarkup] = useState<number>(50);
  const [markupResult, setMarkupResult] = useState<number>(0);

  // Investment Mode State
  const [finalPrice, setFinalPrice] = useState<number>(0);
  const [investmentPercent, setInvestmentPercent] = useState<number>(0);
  const [investmentValue, setInvestmentValue] = useState<number>(0);
  const [netPrice, setNetPrice] = useState<number>(0);

  // Calculations
  useEffect(() => {
    const cost = unitsPerBox > 0 ? boxPrice / unitsPerBox : 0;
    setUnitCost(cost);
    setMarginCost(cost);
    setMarkupCost(cost);
  }, [boxPrice, unitsPerBox]);

  useEffect(() => {
    const result = desiredMargin < 100 ? marginCost / (1 - desiredMargin / 100) : 0;
    setMarginResult(result);
  }, [marginCost, desiredMargin]);

  useEffect(() => {
    const result = markupCost * (1 + desiredMarkup / 100);
    setMarkupResult(result);
  }, [markupCost, desiredMarkup]);

  useEffect(() => {
    const value = finalPrice * (investmentPercent / 100);
    setInvestmentValue(value);
    setNetPrice(finalPrice - value);
  }, [finalPrice, investmentPercent]);

  const reset = () => {
    setBoxPrice(0);
    setUnitsPerBox(12);
    setMarginCost(0);
    setDesiredMargin(30);
    setMarkupCost(0);
    setDesiredMarkup(50);
    setSellingPrice(0);
    setFinalPrice(0);
    setInvestmentPercent(0);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ 
            opacity: 1, 
            y: 0, 
            scale: 1,
            height: isMinimized ? "auto" : "auto"
          }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="fixed bottom-6 right-6 w-full max-w-[400px] bg-white rounded-[2rem] shadow-2xl border border-slate-200 z-[200] overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[#FFF9F2] px-6 py-4 flex items-center justify-between border-b border-[#FEEBC8]">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FF9F43] rounded-xl shadow-lg shadow-orange-200">
                <Calculator className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-black text-[#1E293B] tracking-tight text-lg">Calculadora de Preços</h3>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={reset} className="p-2 hover:bg-orange-100 rounded-lg transition-colors text-slate-600">
                <RotateCcw className="w-4 h-4" />
              </button>
              <button onClick={() => setIsMinimized(!isMinimized)} className="p-2 hover:bg-orange-100 rounded-lg transition-colors text-slate-600">
                {isMinimized ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              <button onClick={onClose} className="p-2 hover:bg-orange-100 rounded-lg transition-colors text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <div className="p-8 space-y-8">
              {/* Tabs */}
              <div className="bg-[#E9F0F5] p-1.5 rounded-[1.5rem] flex gap-1">
                {(["unit", "margin", "markup", "investment"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setMode(t)}
                    className={cn(
                      "flex-1 py-3 rounded-[1.25rem] text-[10px] font-black transition-all",
                      mode === t 
                        ? "bg-white text-[#1E293B] shadow-md ring-2 ring-blue-500/10" 
                        : "text-[#475569] hover:text-[#1E293B]"
                    )}
                  >
                    {t === "unit" ? "Valor Unit." : t === "margin" ? "Margem" : t === "markup" ? "Markup" : "Invest."}
                  </button>
                ))}
              </div>

              {/* Content */}
              <div className="space-y-6">
                {mode === "unit" && (
                  <div className="grid grid-cols-2 gap-x-6 gap-y-6">
                    <div className="space-y-3">
                      <label className="text-sm font-black text-[#1E293B] tracking-tight">Valor da Caixa (R$)</label>
                      <input 
                        type="number" 
                        value={boxPrice || ""} 
                        onChange={(e) => setBoxPrice(Number(e.target.value))}
                        placeholder="0,00"
                        className="w-full px-5 py-4 bg-white border border-[#E2E8F0] rounded-2xl font-bold text-[#1E293B] focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500/20 transition-all placeholder:text-slate-300"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-sm font-black text-[#1E293B] tracking-tight">Unidades/Caixa</label>
                      <input 
                        type="number" 
                        value={unitsPerBox || ""} 
                        onChange={(e) => setUnitsPerBox(Number(e.target.value))}
                        placeholder="12"
                        className="w-full px-5 py-4 bg-white border border-[#E2E8F0] rounded-2xl font-bold text-[#1E293B] focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500/20 transition-all placeholder:text-slate-300"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-sm font-black text-[#1E293B] tracking-tight">Custo Unitario (R$)</label>
                      <div className="w-full px-5 py-4 bg-white border border-[#E2E8F0] rounded-2xl font-black text-[#1E293B] flex items-center">
                        {unitCost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                    </div>
                    <div className="space-y-3">
                      <label className="text-sm font-black text-[#1E293B] tracking-tight">Preco de Venda (R$)</label>
                      <input 
                        type="number" 
                        value={sellingPrice || ""} 
                        onChange={(e) => setSellingPrice(Number(e.target.value))}
                        placeholder="0,00"
                        className="w-full px-5 py-4 bg-white border border-[#E2E8F0] rounded-2xl font-bold text-[#1E293B] focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500/20 transition-all placeholder:text-slate-300"
                      />
                    </div>
                  </div>
                )}

                {mode === "margin" && (
                  <div className="space-y-6">
                    <p className="text-sm text-[#64748B] font-medium leading-relaxed">
                      Informe o custo e a margem desejada para calcular o preço de venda.
                    </p>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="text-sm font-black text-[#1E293B] tracking-tight">Custo Unitario (R$)</label>
                        <input 
                          type="number" 
                          value={marginCost || ""} 
                          onChange={(e) => setMarginCost(Number(e.target.value))}
                          placeholder="0,00"
                          className="w-full px-5 py-4 bg-white border border-[#E2E8F0] rounded-2xl font-bold text-[#1E293B] focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500/20 transition-all placeholder:text-slate-300"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-sm font-black text-[#1E293B] tracking-tight">Margem Desejada (%)</label>
                        <input 
                          type="number" 
                          value={desiredMargin || ""} 
                          onChange={(e) => setDesiredMargin(Number(e.target.value))}
                          placeholder="30"
                          className="w-full px-5 py-4 bg-white border border-[#E2E8F0] rounded-2xl font-bold text-[#1E293B] focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500/20 transition-all placeholder:text-slate-300"
                        />
                      </div>
                    </div>
                    <div className="bg-[#F1F5F9] p-6 rounded-[1.5rem] border border-[#E2E8F0] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-black text-[#1E293B]">Preço de Venda</span>
                        <span className="text-2xl font-black text-[#1E293B] font-mono">
                          R$ {marginResult.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="pt-3 border-t border-slate-200">
                        <p className="text-xs text-[#64748B] font-bold">
                          <span className="text-slate-900">Margem</span> = (Preco - Custo) / Preco x 100
                        </p>
                        <p className="text-[11px] text-[#94A3B8] font-medium mt-1">
                          Ex: Custo R$10, Margem 30% = Venda R$14,29
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {mode === "markup" && (
                  <div className="space-y-6">
                    <p className="text-sm text-[#64748B] font-medium leading-relaxed">
                      Informe o custo e o markup desejado para calcular o preço de venda.
                    </p>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="text-sm font-black text-[#1E293B] tracking-tight">Custo Unitario (R$)</label>
                        <input 
                          type="number" 
                          value={markupCost || ""} 
                          onChange={(e) => setMarkupCost(Number(e.target.value))}
                          placeholder="0,00"
                          className="w-full px-5 py-4 bg-white border border-[#E2E8F0] rounded-2xl font-bold text-[#1E293B] focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500/20 transition-all placeholder:text-slate-300"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-sm font-black text-[#1E293B] tracking-tight">Markup Desejado (%)</label>
                        <input 
                          type="number" 
                          value={desiredMarkup || ""} 
                          onChange={(e) => setDesiredMarkup(Number(e.target.value))}
                          placeholder="50"
                          className="w-full px-5 py-4 bg-white border border-[#E2E8F0] rounded-2xl font-bold text-[#1E293B] focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500/20 transition-all placeholder:text-slate-300"
                        />
                      </div>
                    </div>
                    <div className="bg-[#F1F5F9] p-6 rounded-[1.5rem] border border-[#E2E8F0] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-black text-[#1E293B]">Preço de Venda</span>
                        <span className="text-2xl font-black text-[#1E293B] font-mono">
                          R$ {markupResult.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="pt-3 border-t border-slate-200">
                        <p className="text-xs text-[#64748B] font-bold">
                          <span className="text-slate-900">Markup</span> = (Preco - Custo) / Custo x 100
                        </p>
                        <p className="text-[11px] text-[#94A3B8] font-medium mt-1">
                          Ex: Custo R$10, Markup 50% = Venda R$15,00
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {mode === "investment" && (
                  <div className="space-y-6">
                    <p className="text-sm text-[#64748B] font-medium leading-relaxed">
                      Calcule o valor do investimento (desconto) em Sell-Out.
                    </p>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="text-sm font-black text-[#1E293B] tracking-tight">Preço Final Unit. (R$)</label>
                        <input 
                          type="number" 
                          value={finalPrice || ""} 
                          onChange={(e) => setFinalPrice(Number(e.target.value))}
                          placeholder="0,00"
                          className="w-full px-5 py-4 bg-white border border-[#E2E8F0] rounded-2xl font-bold text-[#1E293B] focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500/20 transition-all placeholder:text-slate-300"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-sm font-black text-[#1E293B] tracking-tight">% Investimento</label>
                        <input 
                          type="number" 
                          value={investmentPercent || ""} 
                          onChange={(e) => setInvestmentPercent(Number(e.target.value))}
                          placeholder="0"
                          className="w-full px-5 py-4 bg-white border border-[#E2E8F0] rounded-2xl font-bold text-[#1E293B] focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500/20 transition-all placeholder:text-slate-300"
                        />
                      </div>
                    </div>
                    <div className="bg-[#F1F5F9] p-6 rounded-[1.5rem] border border-[#E2E8F0] space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-black text-[#1E293B]">Valor Investimento</span>
                        <span className="text-xl font-black text-blue-600 font-mono">
                          R$ {investmentValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                        <span className="text-sm font-black text-[#1E293B]">Preço Líquido</span>
                        <span className="text-xl font-black text-emerald-600 font-mono">
                          R$ {netPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="pt-2">
                        <p className="text-[11px] text-[#94A3B8] font-medium">
                          O investimento é calculado sobre o preço final unitário.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
