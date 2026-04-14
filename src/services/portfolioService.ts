import { PortfolioItem } from "../constants/portfolio";
import { Category } from "../types";

const SHEET_URL = "https://docs.google.com/spreadsheets/d/19n-6I18a91hhpcw-4Z2iJJE7btrHGSex48l4oUPE918/export?format=csv&gid=0";

const normalize = (str: string) => 
  str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const CATEGORY_MAP: Record<string, Category> = {
  "acucar": "AÇÚCAR",
  "acucares": "AÇÚCAR",
  "adocante": "ADOÇANTE",
  "adocantes": "ADOÇANTE",
  "biscoito": "BISCOITOS",
  "biscoitos": "BISCOITOS",
  "cafe": "CAFÉS",
  "cafes": "CAFÉS",
  "massa": "MASSAS",
  "massas": "MASSAS",
  "grao": "GRÃOS",
  "graos": "GRÃOS",
  "pescado": "PESCADO",
  "pescados": "PESCADO",
  "tempero": "TEMPEROS e MOLHOS",
  "temperos": "TEMPEROS e MOLHOS",
  "temperos e molhos": "TEMPEROS e MOLHOS",
  "mistura": "MISTURAS",
  "misturas": "MISTURAS",
  "azeite": "AZEITE",
  "azeites": "AZEITE"
};

export async function fetchOnlinePortfolio(): Promise<PortfolioItem[]> {
  try {
    const response = await fetch(SHEET_URL);
    if (!response.ok) throw new Error("Falha ao carregar planilha");
    
    const csvText = await response.text();
    const lines = csvText.split(/\r?\n/);
    
    const items: PortfolioItem[] = [];
    
    // Detect delimiter (comma or semicolon) from header
    const header = lines[0] || "";
    const delimiter = header.includes(";") ? ";" : ",";
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const parts: string[] = [];
      let current = "";
      let inQuotes = false;
      
      for (let j = 0; j < line.length; j++) {
        const char = line[j];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === delimiter && !inQuotes) {
          parts.push(current.trim().replace(/^"|"$/g, ''));
          current = "";
        } else {
          current += char;
        }
      }
      parts.push(current.trim().replace(/^"|"$/g, ''));
      
      if (parts.length >= 4) {
        const rawCategory = parts[0];
        const normalizedCat = normalize(rawCategory);
        const mappedCategory = CATEGORY_MAP[normalizedCat] || rawCategory.toUpperCase() as Category;

        items.push({
          category: mappedCategory,
          family: parts[1] || "---",
          code: parts[2] || "---",
          name: parts[3] || "Produto sem nome",
          unit: parts[4] || "un"
        });
      }
    }
    
    return items;
  } catch (error) {
    console.error("Error fetching portfolio:", error);
    throw error;
  }
}
