import Papa from "papaparse";
import { SellOutData, Category, MonthlyData } from "../types";

const createEmptyMonthlyData = (): MonthlyData => ({
  jan: 0, fev: 0, mar: 0, abr: 0, mai: 0, jun: 0,
  jul: 0, ago: 0, set: 0, out: 0, nov: 0, dez: 0
});

export const parseSellOutCSV = (file: File): Promise<SellOutData> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      complete: (results) => {
        try {
          const data = results.data as string[][];
          
          if (data.length < 5) {
            throw new Error("Arquivo muito curto ou inválido.");
          }

          // Initialize structure
          const result: SellOutData = {
            volumeCompras: {
              "2024": createEmptyMonthlyData(),
              "2025": createEmptyMonthlyData(),
              "2026": createEmptyMonthlyData(),
              yoy: createEmptyMonthlyData(),
              ytd: createEmptyMonthlyData(),
            },
            volumeFaturamento: {
              "2024": createEmptyMonthlyData(),
              "2025": createEmptyMonthlyData(),
              "2026": createEmptyMonthlyData(),
              yoy: createEmptyMonthlyData(),
              ytd: createEmptyMonthlyData(),
            },
            faturamentoPorCategoria: {} as any,
            coberturaPorCategoria: {} as any,
            cobertura: {
              baseAtiva: createEmptyMonthlyData(),
              "2024": createEmptyMonthlyData(),
              "2025": createEmptyMonthlyData(),
              "2026": createEmptyMonthlyData(),
              yoy: createEmptyMonthlyData(),
              percentCobBaseAtiva: createEmptyMonthlyData(),
            },
          };

          // Initialize categories
          const categories: Category[] = ["AÇÚCAR", "ADOÇANTE", "BISCOITOS", "CAFÉS", "MASSAS", "GRÃOS", "PESCADO", "TEMPEROS e MOLHOS", "MISTURAS", "AZEITE"];
          const normalizedCategories = categories.map(cat => ({ original: cat, normalized: cat.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase() }));

          categories.forEach(cat => {
            result.faturamentoPorCategoria[cat] = {
              "2024": createEmptyMonthlyData(),
              "2025": createEmptyMonthlyData(),
              "2026": createEmptyMonthlyData(),
              yoy: createEmptyMonthlyData(),
            };
            result.coberturaPorCategoria[cat] = {
              "2024": createEmptyMonthlyData(),
              "2025": createEmptyMonthlyData(),
              "2026": createEmptyMonthlyData(),
              yoy: createEmptyMonthlyData(),
            };
          });

          let currentCategory: Category | null = null;
          let currentSection: string = "";

          // Parsing logic: 
          // We look for keywords in the first column and extract the 12 month values
          data.forEach(row => {
            const section = row[0]?.trim().toUpperCase() || "";
            if (section) currentSection = section;
            
            const col2 = row[2]?.trim().toUpperCase() || "";
            const col4 = row[4]?.trim().toUpperCase() || "";
            
            // Helper to extract 12 months from a row starting at index 5
            const extractMonths = (startIdx: number = 5): MonthlyData => {
              const months: (keyof MonthlyData)[] = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
              const mData = createEmptyMonthlyData();
              months.forEach((m, i) => {
                const val = row[startIdx + i];
                if (val) {
                  const isPercent = val.includes("%");
                  // Remove currency symbols, dots (thousands), and replace comma with dot (decimal)
                  const cleaned = val.replace(/[R$\s.]/g, "").replace(",", ".");
                  let num = parseFloat(cleaned) || 0;
                  if (isPercent) num = num / 100;
                  mData[m] = num;
                }
              });
              return mData;
            };

            // Detect Year
            let year: "2024" | "2025" | "2026" | null = null;
            if (col2.includes("2024") || col4.includes("2024")) year = "2024";
            else if (col2.includes("2025") || col4.includes("2025")) year = "2025";
            else if (col2.includes("2026") || col4.includes("2026")) year = "2026";

            const isYoY = col2.includes("YOY") || col4.includes("YOY");

            if (currentSection.includes("VOLUME DE COMPRAS")) {
              if (year) result.volumeCompras[year] = extractMonths();
              else if (isYoY) result.volumeCompras.yoy = extractMonths();
            } else if (currentSection.includes("VOLUME DE FATURAMENTO")) {
              if (year) result.volumeFaturamento[year] = extractMonths();
              else if (isYoY) result.volumeFaturamento.yoy = extractMonths();
            } else if (currentSection.includes("COBERTURA") && !currentSection.includes("CATEGORIA")) {
              if (year) result.cobertura[year] = extractMonths();
              else if (col2.includes("BASE ATIVA")) result.cobertura.baseAtiva = extractMonths();
              else if (isYoY) result.cobertura.yoy = extractMonths();
              else if (col2.includes("% COB. / BASE")) result.cobertura.percentCobBaseAtiva = extractMonths();
            } else if (currentSection.includes("FATURAMENTO POR CATEGORIA")) {
              if (col2) {
                const normalizedCol2 = col2.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
                const foundCat = normalizedCategories.find(cat => normalizedCol2.includes(cat.normalized));
                if (foundCat) currentCategory = foundCat.original;
              }
              
              if (currentCategory && result.faturamentoPorCategoria[currentCategory]) {
                if (year) {
                  result.faturamentoPorCategoria[currentCategory][year] = extractMonths();
                } else if (isYoY) {
                  result.faturamentoPorCategoria[currentCategory].yoy = extractMonths();
                }
              }
            } else if (currentSection.includes("COBERTURA POR CATEGORIA")) {
              if (col2) {
                const normalizedCol2 = col2.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
                const foundCat = normalizedCategories.find(cat => normalizedCol2.includes(cat.normalized));
                if (foundCat) currentCategory = foundCat.original;
              }
              
              if (currentCategory && result.coberturaPorCategoria[currentCategory]) {
                if (year) {
                  result.coberturaPorCategoria[currentCategory][year] = extractMonths();
                } else if (isYoY) {
                  result.coberturaPorCategoria[currentCategory].yoy = extractMonths();
                }
              }
            }
          });

          resolve(result);
        } catch (error) {
          reject(error);
        }
      },
      error: (error) => {
        reject(error);
      },
      header: false,
      skipEmptyLines: true
    });
  });
};
