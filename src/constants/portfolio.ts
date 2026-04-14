import { Category } from "../types";

export interface PortfolioItem {
  category: Category;
  family: string;
  code: string;
  name: string;
  unit: string;
}

export const CAMIL_PORTFOLIO: PortfolioItem[] = [
  // AÇÚCAR
  { category: "AÇÚCAR", family: "Refinado Amorfo", code: "409001139", name: "ACUCAR REF AMORFO ESPECIAL 10X1 UNIAO", unit: "KG" },
  { category: "AÇÚCAR", family: "Refinado Amorfo", code: "409000113", name: "ACUCAR REFINADO AMORFO DABARRA 10X01KG", unit: "KG" },
  { category: "AÇÚCAR", family: "Cristal", code: "409001123", name: "ACUCAR CRISTAL 10X1 UNIAO CRISTALCUCAR", unit: "KG" },
  { category: "AÇÚCAR", family: "Açúcares Especiais", code: "409001130", name: "AÇÚCAR REF CONFEITEIRO GLAÇÚCAR UNIÃO 20X500", unit: "KG" },
  { category: "AÇÚCAR", family: "Açúcares Especiais", code: "409003014", name: "ACUCAR UNIAO MASCAVO 12X1 KG", unit: "KG" },
  
  // GRÃOS
  { category: "GRÃOS", family: "Arroz", code: "1125", name: "ARROZ BENEF/POLI L/F T1 CAMIL - 6X5 KG", unit: "FD" },
  { category: "GRÃOS", family: "Arroz", code: "6203", name: "ARROZ CAMIL RESERVA ESPECIAL T1 10X1", unit: "FD" },
  { category: "GRÃOS", family: "Feijão", code: "9491", name: "FEIJAO CAMIL CARIOCA T1 EXPORT 10 X 1", unit: "FD" },
  { category: "GRÃOS", family: "Feijão", code: "5161", name: "FEIJAO PRETO T-1 CAMIL - 10X1", unit: "FD" },
  
  // BISCOITOS
  { category: "BISCOITOS", family: "Rosquinhas", code: "80100001", name: "ROSQUINHA MABEL COCO 18X600G", unit: "CX" },
  { category: "BISCOITOS", family: "Rosquinhas", code: "80100004", name: "ROSQUINHA MABEL LEITE 18X600G", unit: "CX" },
  { category: "BISCOITOS", family: "Recheados", code: "80100015", name: "RECHEADO MABEL CHOCOLATE 33X140G", unit: "CX" },
  { category: "BISCOITOS", family: "Cookies", code: "81200001", name: "COOKIE TODDY CHOCOLATE 30X133G", unit: "CX" },
  
  // MASSAS
  { category: "MASSAS", family: "Massa Seca", code: "4300150000", name: "MAC PENA OVOS 500G STA AMALIA 20x500 G", unit: "FD" },
  { category: "MASSAS", family: "Massa Seca", code: "4300150010", name: "MAC PARAFUSO OVOS 500G STA AMALIA 20x500 G", unit: "FD" },
  { category: "MASSAS", family: "Massa Seca", code: "4300150036", name: "MAC ESPAGUETE 8 OVOS 500G STA AMALIA 30x500 G", unit: "FD" },
  { category: "MASSAS", family: "Lasanha", code: "4300150072", name: "MAC LASANHA OVOS DIR 500GR STA AMALIA 20x500 G", unit: "FD" },
  
  // CAFÉS
  { category: "CAFÉS", family: "Café", code: "70030004", name: "CAFE BOM DIA TRADICIONAL ALMOFADA 20x250G", unit: "FD" },
  { category: "CAFÉS", family: "Café", code: "70030001", name: "CAFE BOM DIA TRADICIONAL ALMOFADA 10x500G", unit: "FD" },
  { category: "CAFÉS", family: "Café", code: "70020001", name: "CAFE SELETO TRADICIONAL ALMOFADA 10x500G", unit: "FD" },
  { category: "CAFÉS", family: "Café", code: "70030005", name: "CAFE BOM DIA EXTRAFORTE ALMOFADA 20x250G", unit: "FD" },
  { category: "CAFÉS", family: "Café", code: "70010001", name: "CAFE UNIAO TRADICIONAL POUCH 10x500G", unit: "CX" },
  { category: "CAFÉS", family: "Cápsula", code: "73030001", name: "CAFE EM CAPSULA UNIAO RISTRETTO NSP 10X52G", unit: "CX" },
  
  // PESCADO
  { category: "PESCADO", family: "Sardinha", code: "300004506", name: "SARDINHA COQUEIRO TOMATE 48X250g", unit: "CX" },
  { category: "PESCADO", family: "Atum", code: "300006316", name: "ATUM COQUEIRO PEDAÇOS AO NATURAL 24X170G", unit: "CX" },
  { category: "PESCADO", family: "Atum", code: "300004513", name: "ATUM COQUEIRO RALADO OLEO 24X170G", unit: "CX" },
  { category: "PESCADO", family: "Patê", code: "306320", name: "PATE DE AZEITONA COQUEIRO COM ATUM 170G", unit: "UN" },
  
  // TEMPEROS e MOLHOS
  { category: "TEMPEROS e MOLHOS", family: "Azeite", code: "2771", name: "AZEITE DE OLIVA EXTRA VIRGEM COCINERO 12 X 250ML COD 22558", unit: "CX" },
  { category: "TEMPEROS e MOLHOS", family: "Queijo Ralado", code: "2600000000", name: "QUEIJO RALADO 50G PARMESAO STA AMALIA 20x50 G", unit: "CX" },
  
  // ADOÇANTE
  { category: "ADOÇANTE", family: "Adoçante Em Pó", code: "409002033", name: "UNIAO ADOCANTE SACHE SUCRALOSE ATACADO 400X600MG - AZUL", unit: "CX" },
  { category: "ADOÇANTE", family: "Adoçante Liquido", code: "409003016", name: "UNIAO ADOÇANTE LÍQUIDO SUCRALOSE 12X65ML", unit: "CX" },
  
  // MISTURAS
  { category: "MISTURAS", family: "Gelatina", code: "2200000051", name: "GELATINA PO UVA 20G STA AMALIA 36x20 G", unit: "CX" },
  { category: "MISTURAS", family: "Achocolatados", code: "4600000003", name: "ACHOCOLATADO PO SACHE 12x700G SANTA AMALIA", unit: "CX" },
  { category: "MISTURAS", family: "Mistura de Bolo", code: "409000126", name: "UNIAO MISTURA PARA BOLO BROWNIE 12X480G", unit: "CX" },
];
