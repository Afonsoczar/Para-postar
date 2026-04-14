import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2, Info, ArrowRight } from "lucide-react";
import { parseSellOutCSV } from "../lib/csvParser";
import { SellOutData, Distributor } from "../types";
import { cn } from "../lib/utils";

interface ImportDataProps {
  onDataImported: (data: SellOutData, distributor: Distributor) => void;
}

export default function ImportData({ onDataImported }: ImportDataProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [selectedDistributor, setSelectedDistributor] = useState<Distributor>("MAFRIO ALAGOAS");

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.endsWith(".csv") && !file.name.endsWith(".txt")) {
      setError("Por favor, selecione um arquivo CSV ou TXT.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const data = await parseSellOutCSV(file);
      
      // Basic validation: check if we extracted at least some data
      const hasData = data.volumeFaturamento && 
        (data.volumeFaturamento["2024"] || data.volumeFaturamento["2025"] || data.volumeFaturamento["2026"]);
      
      if (!hasData) {
        throw new Error("Formato de arquivo inválido ou dados não encontrados.");
      }

      onDataImported(data, selectedDistributor);
      setSuccess(true);
    } catch (err) {
      console.error(err);
      setError("Erro ao processar o arquivo. Verifique se o formato está correto.");
    } finally {
      setIsLoading(false);
    }
  }, [onDataImported, selectedDistributor]);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-20 pt-10">
      <div className="flex justify-center gap-4">
        {(["MAFRIO ALAGOAS", "AÇAI SERGIPE"] as Distributor[]).map((dist) => (
          <button
            key={dist}
            onClick={() => setSelectedDistributor(dist)}
            className={cn(
              "px-8 py-4 rounded-2xl text-sm font-black transition-all duration-300 border-2",
              selectedDistributor === dist 
                ? "bg-brand-primary text-white border-brand-primary shadow-xl shadow-blue-500/20 scale-105" 
                : "bg-white text-gray-400 border-gray-100 hover:border-gray-200"
            )}
          >
            {dist}
          </button>
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={cn(
          "relative border-4 border-dashed rounded-[3rem] p-16 transition-all duration-500 flex flex-col items-center justify-center text-center group overflow-hidden",
          isDragging ? "border-brand-primary bg-blue-50/50 scale-[1.02]" : "border-gray-100 bg-white hover:border-gray-200"
        )}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-gray-50/30 pointer-events-none" />
        
        <input 
          type="file" 
          accept=".csv,.txt"
          onChange={onFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        
        <motion.div 
          animate={isLoading ? { rotate: 360 } : {}}
          transition={isLoading ? { repeat: Infinity, duration: 2, ease: "linear" } : {}}
          className={cn(
            "w-28 h-28 rounded-[2rem] flex items-center justify-center mb-8 transition-all duration-500 shadow-2xl relative z-20",
            success ? "bg-emerald-500 text-white shadow-emerald-500/20" : "bg-brand-primary text-white shadow-blue-500/20"
          )}
        >
          {isLoading ? (
            <Loader2 className="w-12 h-12" />
          ) : success ? (
            <CheckCircle2 className="w-12 h-12" />
          ) : (
            <Upload className="w-12 h-12 transition-transform group-hover:-translate-y-1" />
          )}
        </motion.div>

        <div className="relative z-20 space-y-3">
          <h3 className="text-2xl font-black text-gray-900 tracking-tight">
            {isLoading ? "Processando planilha..." : success ? "Dados importados com sucesso!" : "Arraste sua planilha aqui"}
          </h3>
          <p className="text-gray-500 max-w-xs mx-auto font-medium leading-relaxed">
            {success ? "O dashboard já foi atualizado com as novas informações estratégicas." : "Ou clique para selecionar o arquivo do seu computador (.csv ou .txt)"}
          </p>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="mt-8 flex items-center gap-3 text-red-600 bg-red-50 px-6 py-3 rounded-2xl border border-red-100 relative z-20"
            >
              <AlertCircle className="w-5 h-5" />
              <span className="text-sm font-black uppercase tracking-wider">{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {!isLoading && !success && (
          <div className="mt-10 flex items-center gap-6 text-[10px] font-black text-gray-300 uppercase tracking-[0.2em] relative z-20">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span>CSV / TXT</span>
            </div>
            <div className="w-1 h-1 bg-gray-200 rounded-full" />
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4" />
              <span>Separado por ";"</span>
            </div>
          </div>
        )}
      </motion.div>

      {/* Instructions */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-[3rem] p-12 shadow-sm border border-gray-100 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 -mr-20 -mt-20 bg-blue-50 rounded-full blur-3xl opacity-50" />
        
        <h4 className="text-2xl font-black text-gray-900 mb-10 flex items-center gap-3 relative z-10">
          <div className="p-2 bg-blue-100 rounded-xl text-brand-primary">
            <Info className="w-6 h-6" />
          </div>
          Como preparar seu arquivo
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative z-10">
          {[
            {
              step: "01",
              title: "Formato do Arquivo",
              desc: "Exporte sua planilha para o formato CSV ou TXT, garantindo que o separador seja ponto e vírgula (;).",
              color: "text-blue-600 bg-blue-50"
            },
            {
              step: "02",
              title: "Estrutura de Colunas",
              desc: "Mantenha a legenda na Coluna A e os dados mensais a partir da Coluna B (Janeiro a Dezembro).",
              color: "text-emerald-600 bg-emerald-50"
            },
            {
              step: "03",
              title: "Rótulos de Seção",
              desc: "O sistema identifica automaticamente as seções 'VOLUME DE COMPRAS', 'VOLUME DE FATURAMENTO' e 'COBERTURA'.",
              color: "text-amber-600 bg-amber-50"
            }
          ].map((item, idx) => (
            <div key={idx} className="space-y-4 group">
              <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-black transition-transform group-hover:scale-110", item.color)}>
                {item.step}
              </div>
              <div className="space-y-2">
                <h5 className="text-lg font-black text-gray-900 tracking-tight flex items-center gap-2">
                  {item.title}
                  <ArrowRight className="w-4 h-4 text-gray-300 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </h5>
                <p className="text-sm text-gray-500 leading-relaxed font-medium">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
