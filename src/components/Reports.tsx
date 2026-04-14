import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  FileDown, 
  FileSpreadsheet, 
  FileText, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Wallet,
  Target,
  LayoutDashboard,
  Loader2,
  Sparkles,
  RefreshCw
} from "lucide-react";
import { cn, formatCurrency, formatNumber } from "../lib/utils";
import { DashboardState, Distributor, Category } from "../types";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { GoogleGenAI } from "@google/genai";
import Markdown from "react-markdown";

interface ReportsProps {
  state: DashboardState;
}

type ReportType = "total" | "sell-in" | "sell-out" | "conta-corrente" | "metas";

interface ReportOption {
  id: ReportType;
  title: string;
  description: string;
  icon: React.ElementType;
  color: string;
}

const REPORT_OPTIONS: ReportOption[] = [
  {
    id: "total",
    title: "Relatório Total",
    description: "Visão completa de todos os indicadores do distribuidor",
    icon: LayoutDashboard,
    color: "bg-blue-500"
  },
  {
    id: "sell-in",
    title: "Relatório Sell-In",
    description: "Detalhamento de pedidos e compras realizadas",
    icon: TrendingUp,
    color: "bg-emerald-500"
  },
  {
    id: "sell-out",
    title: "Relatório Sell-Out",
    description: "Análise de faturamento, volume e cobertura",
    icon: TrendingDown,
    color: "bg-violet-500"
  },
  {
    id: "conta-corrente",
    title: "Relatório Conta Corrente",
    description: "Saldos, verbas e movimentações financeiras",
    icon: Wallet,
    color: "bg-amber-500"
  },
  {
    id: "metas",
    title: "Relatório Metas",
    description: "Acompanhamento de objetivos e atingimento",
    icon: Target,
    color: "bg-rose-500"
  }
];

export default function Reports({ state }: ReportsProps) {
  const [isGenerating, setIsGenerating] = useState<string | null>(null);
  const [lastGenerated, setLastGenerated] = useState<{ type: string, format: string } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [geminiAnalysis, setGeminiAnalysis] = useState<string | null>(null);

  const getActiveDistributors = () => {
    if (state.selectedDistributor === "TODOS") {
      return Object.entries(state.distributors).map(([name, data]) => ({ name: name as Distributor, data }));
    }
    return [{ name: state.selectedDistributor as Distributor, data: state.distributors[state.selectedDistributor as Distributor] }];
  };

  const generateExcel = async (type: ReportType) => {
    setIsGenerating(`${type}-excel`);
    
    try {
      const wb = XLSX.utils.book_new();
      const activeDists = getActiveDistributors();

      activeDists.forEach(dist => {
        const dataRows: any[] = [];
        
        if (type === "total" || type === "sell-in") {
          dataRows.push(["--- SELL-IN (PEDIDOS) ---"]);
          dataRows.push(["ID", "Data", "Categoria", "Valor", "Volume"]);
          dist.data.sellInOrders.forEach(order => {
            dataRows.push([order.id, order.date, order.category, order.value, order.volume]);
          });
          dataRows.push([]);
        }

        if ((type === "total" || type === "sell-out") && dist.data.sellOut) {
          const so = dist.data.sellOut;
          dataRows.push(["--- SELL-OUT (PERFORMANCE) ---"]);
          dataRows.push(["Mês", "Volume Compras 2026", "Faturamento 2026", "Cobertura 2026"]);
          
          const months = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
          months.forEach(m => {
            dataRows.push([
              m.toUpperCase(),
              so.volumeCompras["2026"][m as keyof typeof so.volumeCompras["2026"]],
              so.volumeFaturamento["2026"][m as keyof typeof so.volumeFaturamento["2026"]],
              so.cobertura["2026"][m as keyof typeof so.cobertura["2026"]]
            ]);
          });
          dataRows.push([]);
          
          dataRows.push(["--- FATURAMENTO POR CATEGORIA (2026) ---"]);
          dataRows.push(["Categoria", ...months.map(m => m.toUpperCase())]);
          Object.entries(so.faturamentoPorCategoria).forEach(([cat, years]) => {
            dataRows.push([cat, ...months.map(m => years["2026"][m as keyof typeof years["2026"]])]);
          });
          dataRows.push([]);
        }

        if (type === "conta-corrente") {
          dataRows.push(["--- CONTA CORRENTE ---"]);
          dataRows.push(["Funcionalidade em desenvolvimento"]);
        }

        if (type === "metas") {
          dataRows.push(["--- METAS ---"]);
          dataRows.push(["Funcionalidade em desenvolvimento"]);
        }

        const ws = XLSX.utils.aoa_to_sheet(dataRows);
        XLSX.utils.book_append_sheet(wb, ws, dist.name.substring(0, 31));
      });

      XLSX.writeFile(wb, `Relatorio_${type.toUpperCase()}_${new Date().toISOString().split('T')[0]}.xlsx`);
      setLastGenerated({ type, format: "Excel" });
    } catch (error) {
      console.error("Error generating Excel:", error);
    } finally {
      setIsGenerating(null);
    }
  };

  const generatePDF = async (type: ReportType) => {
    setIsGenerating(`${type}-pdf`);
    
    try {
      const doc = new jsPDF();
      const activeDists = getActiveDistributors();
      const dateStr = new Date().toLocaleDateString('pt-BR');

      activeDists.forEach((dist, index) => {
        if (index > 0) doc.addPage();

        // Header
        doc.setFontSize(20);
        doc.setTextColor(0, 27, 61); // Brand primary
        doc.text(`Relatório de Performance: ${dist.name}`, 14, 22);
        
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text(`Tipo: ${REPORT_OPTIONS.find(o => o.id === type)?.title}`, 14, 30);
        doc.text(`Data de Geração: ${dateStr}`, 14, 35);

        let currentY = 45;

        if (type === "total" || type === "sell-in") {
          doc.setFontSize(14);
          doc.setTextColor(0, 27, 61);
          doc.text("Sell-In: Pedidos Realizados", 14, currentY);
          
          const sellInData = dist.data.sellInOrders.map(o => [
            o.date,
            o.category,
            formatCurrency(o.value),
            formatNumber(o.volume)
          ]);

          autoTable(doc, {
            startY: currentY + 5,
            head: [['Data', 'Categoria', 'Valor', 'Volume']],
            body: sellInData,
            theme: 'striped',
            headStyles: { fillColor: [0, 71, 171] }
          });
          
          currentY = (doc as any).lastAutoTable.finalY + 15;
        }

        if ((type === "total" || type === "sell-out") && dist.data.sellOut) {
          const so = dist.data.sellOut;
          
          if (currentY > 240) { doc.addPage(); currentY = 20; }
          
          doc.setFontSize(14);
          doc.setTextColor(0, 27, 61);
          doc.text("Sell-Out: Performance Mensal (2026)", 14, currentY);

          const months = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
          const sellOutData = months.map(m => [
            m.toUpperCase(),
            formatNumber(so.volumeCompras["2026"][m as keyof typeof so.volumeCompras["2026"]]),
            formatCurrency(so.volumeFaturamento["2026"][m as keyof typeof so.volumeFaturamento["2026"]]),
            formatNumber(so.cobertura["2026"][m as keyof typeof so.cobertura["2026"]])
          ]);

          autoTable(doc, {
            startY: currentY + 5,
            head: [['Mês', 'Volume Compras', 'Faturamento', 'Cobertura']],
            body: sellOutData,
            theme: 'grid',
            headStyles: { fillColor: [16, 185, 129] }
          });

          currentY = (doc as any).lastAutoTable.finalY + 15;

          if (currentY > 200) { doc.addPage(); currentY = 20; }

          doc.setFontSize(14);
          doc.text("Faturamento por Categoria (2026)", 14, currentY);

          const catData = Object.entries(so.faturamentoPorCategoria).map(([cat, years]) => {
            const total = Object.values(years["2026"]).reduce((a, b) => a + b, 0);
            return [cat, formatCurrency(total)];
          });

          autoTable(doc, {
            startY: currentY + 5,
            head: [['Categoria', 'Total Anual (2026)']],
            body: catData,
            theme: 'striped',
            headStyles: { fillColor: [245, 158, 11] }
          });
          
          currentY = (doc as any).lastAutoTable.finalY + 15;
        }

        if (type === "conta-corrente" || type === "metas") {
          doc.setFontSize(12);
          doc.setTextColor(150);
          doc.text("Dados não disponíveis para este relatório no momento.", 14, currentY);
        }
      });

      doc.save(`Relatorio_${type.toUpperCase()}_${new Date().toISOString().split('T')[0]}.pdf`);
      setLastGenerated({ type, format: "PDF" });
    } catch (error) {
      console.error("Error generating PDF:", error);
    } finally {
      setIsGenerating(null);
    }
  };

  const generateGeminiAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const model = "gemini-3-flash-preview";
      
      const activeDists = getActiveDistributors();
      const dataSummary = activeDists.map(dist => {
        const sellInSummary = dist.data.sellInOrders.map(o => ({
          date: o.date,
          category: o.category,
          value: o.value,
          volume: o.volume,
          product: o.productName
        }));

        const sellOutSummary = dist.data.sellOut ? {
          volume2026: dist.data.sellOut.volumeCompras["2026"],
          revenue2026: dist.data.sellOut.volumeFaturamento["2026"],
          coverage2026: dist.data.sellOut.cobertura["2026"],
          categories: Object.entries(dist.data.sellOut.faturamentoPorCategoria).map(([cat, years]) => ({
            category: cat,
            total2026: Object.values(years["2026"]).reduce((a, b) => a + b, 0)
          }))
        } : "Sem dados de Sell-Out";

        return {
          distributor: dist.name,
          sellIn: sellInSummary,
          sellOut: sellOutSummary
        };
      });

      const prompt = `
        Analise os dados de vendas (Sell-In e Sell-Out) dos seguintes distribuidores para gerar um relatório executivo de alta qualidade para apresentação:
        ${JSON.stringify(dataSummary, null, 2)}

        O relatório deve seguir RIGOROSAMENTE a estrutura abaixo, baseada em slides de apresentação profissional.
        Seja direto, use dados reais do JSON acima e forneça soluções práticas.
        O relatório NÃO deve ser direcionado a ninguém (sem saudações).

        Estrutura do Relatório (Markdown):

        ### 1. Análise SWOT - DIST
        (Identifique Forças, Fraquezas, Oportunidades e Ameaças com base nos dados de faturamento, volume e cobertura)

        ### 2. Cenário Atual
        (Descreva o momento atual da cadeia, sortimento disponível e performance de execução baseada nos números de 2026)

        ### 3. Plano de Ação - Abril
        (Apresente uma tabela com: Categoria | O que fazer? | Como fazer? | Status Sugerido. Foque em reverter Gaps ou acelerar Destaques)

        ### 4. Considerações Finais
        (Desejos, ambições para a rede e objetivos futuros de crescimento)

        Tom profissional, executivo e focado em resultados. 
        Responda em Português do Brasil.
      `;

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
      });

      setGeminiAnalysis(response.text);
    } catch (error) {
      console.error("Gemini Analysis Error:", error);
      setGeminiAnalysis("Erro ao gerar análise. Verifique sua conexão e tente novamente.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-10 pb-20">
      <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-4 bg-blue-50 rounded-2xl">
            <FileDown className="w-8 h-8 text-blue-600" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Central de Relatórios</h2>
            <p className="text-slate-500 font-medium">Gere apresentações detalhadas em Excel ou PDF para seus distribuidores.</p>
          </div>
        </div>

        {lastGenerated && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-3 text-emerald-700 text-sm font-bold"
          >
            <CheckCircle2 className="w-5 h-5" />
            Relatório {REPORT_OPTIONS.find(o => o.id === lastGenerated.type)?.title} em {lastGenerated.format} gerado com sucesso!
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {REPORT_OPTIONS.map((option) => (
            <motion.div
              key={option.id}
              whileHover={{ y: -5 }}
              className="bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-sm hover:shadow-xl transition-all group"
            >
              <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-white shadow-lg", option.color)}>
                <option.icon className="w-7 h-7" />
              </div>
              
              <h3 className="text-xl font-black text-slate-900 mb-2 tracking-tight uppercase">{option.title}</h3>
              <p className="text-slate-500 text-sm font-medium mb-8 leading-relaxed">{option.description}</p>
              
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => generateExcel(option.id)}
                  disabled={!!isGenerating}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-emerald-50 text-emerald-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-100 transition-colors disabled:opacity-50"
                >
                  {isGenerating === `${option.id}-excel` ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <FileSpreadsheet className="w-4 h-4" />
                  )}
                  Excel
                </button>
                <button
                  onClick={() => generatePDF(option.id)}
                  disabled={!!isGenerating}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-rose-50 text-rose-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-rose-100 transition-colors disabled:opacity-50"
                >
                  {isGenerating === `${option.id}-pdf` ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <FileText className="w-4 h-4" />
                  )}
                  PDF
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Gemini Analysis Section */}
      <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/5 rounded-full blur-3xl -mr-32 -mt-32" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -ml-32 -mb-32" />

        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div className="flex items-center gap-4">
              <div className="p-4 bg-violet-50 rounded-2xl">
                <Sparkles className="w-8 h-8 text-violet-600" />
              </div>
              <div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Análise Inteligente (Gemini)</h2>
                <p className="text-slate-500 font-medium">Insights automáticos sobre oportunidades e destaques de performance.</p>
              </div>
            </div>

            <button
              onClick={generateGeminiAnalysis}
              disabled={isAnalyzing}
              className={cn(
                "px-8 py-4 rounded-2xl font-black flex items-center justify-center gap-3 transition-all shadow-xl uppercase text-xs tracking-widest",
                isAnalyzing 
                  ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                  : "bg-violet-600 text-white hover:bg-violet-700 shadow-violet-500/25"
              )}
            >
              {isAnalyzing ? (
                <RefreshCw className="w-5 h-5 animate-spin" />
              ) : (
                <Sparkles className="w-5 h-5" />
              )}
              {isAnalyzing ? "Analisando Dados..." : geminiAnalysis ? "Recalcular Insights" : "Gerar Insights de IA"}
            </button>
          </div>

          {isAnalyzing ? (
            <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
              <div className="relative">
                <div className="w-20 h-20 border-4 border-violet-100 border-t-violet-600 rounded-full animate-spin" />
                <Sparkles className="w-8 h-8 text-violet-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
              <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">Processando dados com Inteligência Artificial...</p>
            </div>
          ) : geminiAnalysis ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-50 rounded-[2rem] p-8 md:p-12 border border-slate-100"
            >
              <div className="prose prose-slate max-w-none prose-headings:font-black prose-headings:uppercase prose-headings:tracking-tight prose-headings:text-slate-900 prose-p:text-slate-600 prose-p:font-medium prose-p:leading-relaxed prose-li:text-slate-600 prose-li:font-medium prose-strong:text-slate-900 prose-strong:font-black">
                <Markdown>{geminiAnalysis}</Markdown>
              </div>
            </motion.div>
          ) : (
            <div className="py-12 border-2 border-dashed border-slate-100 rounded-[2.5rem] flex flex-col items-center justify-center text-center p-8">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                <Target className="w-8 h-8 text-slate-300" />
              </div>
              <h4 className="text-lg font-black text-slate-400 uppercase tracking-tight mb-2">Pronto para Analisar</h4>
              <p className="text-slate-400 text-sm font-medium max-w-md">
                Clique no botão acima para que o Gemini analise seus dados de Sell-In e Sell-Out e identifique tendências e oportunidades.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-100 p-8 rounded-[2.5rem] flex items-start gap-6">
        <div className="p-3 bg-amber-100 rounded-2xl">
          <AlertCircle className="w-6 h-6 text-amber-600" />
        </div>
        <div>
          <h4 className="text-lg font-black text-amber-900 mb-1 tracking-tight uppercase">Dica de Apresentação</h4>
          <p className="text-amber-800/70 text-sm font-medium leading-relaxed">
            Os relatórios em PDF são otimizados para apresentações rápidas e reuniões de alinhamento. 
            Já os relatórios em Excel permitem uma análise mais profunda dos dados e criação de tabelas dinâmicas personalizadas.
          </p>
        </div>
      </div>
    </div>
  );
}
