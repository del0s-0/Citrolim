import fs from "fs";

interface VectorEntry {
  id: string;
  filename: string;
  content: string;
  length: number;
  metadata: {
    source: string;
  };
}

type Topic =
  | "company"
  | "products"
  | "certifications"
  | "traceability"
  | "sustainability"
  | "foodSafety"
  | "suppliers"
  | "operations"
  | "contact";

interface SearchResult {
  entry: VectorEntry;
  score: number;
}

let vectorBase: VectorEntry[] = [];
const vectorBaseFile = "./public/knowledge/vectorBase.json";

const topicTerms: Record<Topic, string[]> = {
  company: [
    "citrolim",
    "empresa",
    "company",
    "quienes son",
    "quien es",
    "about",
    "organization",
    "organizacion",
    "planta",
    "facility",
    "apatzingan",
    "michoacan",
  ],
  products: [
    "producto",
    "productos",
    "product",
    "products",
    "oferta",
    "catalogo",
    "limon",
    "lemon",
    "jugo",
    "juice",
    "concentrado",
    "concentrated",
    "no concentrado",
    "non concentrated",
    "aceite",
    "oil",
    "essential oil",
    "aceite esencial",
    "cascara",
    "peel",
    "dehydrated peel",
    "cascara deshidratada",
    "fresh peel",
    "preservatives",
    "conservadores",
    "clarified",
    "clarificado",
    "unclarified",
    "sin clarificar",
  ],
  certifications: [
    "certificacion",
    "certificaciones",
    "certificate",
    "certified",
    "fssc",
    "22000",
    "gfsi",
    "fda",
    "fsma",
    "iso",
    "sedex",
    "smeta",
    "audit",
    "auditoria",
  ],
  traceability: [
    "trazabilidad",
    "traceability",
    "recall",
    "retiro",
    "mock recall",
    "lote",
    "lot",
    "fifo",
    "one up",
    "one down",
    "rastrear",
    "rastreabilidad",
  ],
  sustainability: [
    "sostenibilidad",
    "sustentabilidad",
    "sustainability",
    "environment",
    "ambiental",
    "emisiones",
    "greenhouse",
    "water",
    "agua",
    "waste",
    "residuos",
    "social",
    "ethical",
    "sedex",
    "smeta",
  ],
  foodSafety: [
    "inocuidad",
    "food safety",
    "haccp",
    "ccp",
    "pcc",
    "allergen",
    "alergenos",
    "microbiological",
    "microbiologico",
    "salmonella",
    "pathogen",
    "patogeno",
    "coa",
  ],
  suppliers: [
    "proveedor",
    "proveedores",
    "supplier",
    "suppliers",
    "aprobacion",
    "approval",
    "risk assessment",
    "evaluacion de riesgo",
    "ingredientes",
    "packaging",
  ],
  operations: [
    "proceso",
    "procesos",
    "process",
    "production",
    "produccion",
    "receiving",
    "milling",
    "distillation",
    "destilacion",
    "packaging",
    "empaque",
    "warehouse",
    "almacen",
    "cold storage",
  ],
  contact: [
    "contacto",
    "contact",
    "telefono",
    "phone",
    "email",
    "correo",
    "direccion",
    "address",
    "houston",
  ],
};

const topicBoosts: Record<Topic, string[]> = {
  company: ["registered legal name", "organization profile", "citrolim s.a. de c.v.", "facility"],
  products: ["scope statement", "production of lemon", "lemon juice", "essential oil", "dehydrated lemon peel"],
  certifications: ["fssc 22000", "gfsi", "fda", "iso 22000", "sedex", "smeta"],
  traceability: ["traceability", "recall", "mock recalls", "one down", "one up", "8 hours"],
  sustainability: ["sustainability", "environmental", "greenhouse gas", "water use", "solid waste", "sedex"],
  foodSafety: ["haccp", "critical control point", "ccp", "allergens", "microbiological", "food safety"],
  suppliers: ["supplier approval", "supplier facilities", "risk assessment", "supplier questionnaire"],
  operations: ["receiving lemons", "milling", "distillation", "packaging", "warehouse", "cold storage"],
  contact: ["tel.", "phone", "email", "address", "houston", "apatzingan"],
};

export function loadVectorBase() {
  if (!fs.existsSync(vectorBaseFile)) {
    console.warn("Vector base not found.");
    return [];
  }

  try {
    const data = fs.readFileSync(vectorBaseFile, "utf-8");
    vectorBase = JSON.parse(data);
    console.log(`✅ Loaded ${vectorBase.length} knowledge fragments`);
    return vectorBase;
  } catch (error) {
    console.error("Error loading vector base:", error);
    return [];
  }
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(value: string): string[] {
  return normalizeText(value)
    .split(/\s+/)
    .filter((word) => word.length > 2);
}

function detectTopics(query: string): Topic[] {
  const normalizedQuery = normalizeText(query);
  return Object.entries(topicTerms)
    .filter(([, terms]) =>
      terms.some((term) => normalizedQuery.includes(normalizeText(term))),
    )
    .map(([topic]) => topic as Topic);
}

function buildRagQuery(query: string, topics: Topic[]): string {
  const expandedTerms = topics.flatMap((topic) => topicTerms[topic]);
  return [query, ...expandedTerms].join(" ");
}

function calculateRelevance(query: string, content: string): number {
  const contentLower = normalizeText(content);
  const queryWords = tokenize(query);

  let score = 0;
  for (const word of queryWords) {
    const regex = new RegExp(`\\b${word}\\b`, "g");
    const matches = contentLower.match(regex);
    if (matches) {
      score += matches.length;
    }
  }

  return score;
}

function applyTopicBoosts(result: SearchResult, topics: Topic[]): SearchResult {
  const content = normalizeText(result.entry.content);
  let score = result.score;

  for (const topic of topics) {
    for (const phrase of topicBoosts[topic]) {
      if (content.includes(normalizeText(phrase))) {
        score += 8;
      }
    }
  }

  return { ...result, score };
}

export async function searchVectorBase(
  query: string,
  topK: number = 6,
): Promise<string> {
  if (vectorBase.length === 0) {
    loadVectorBase();
  }

  if (vectorBase.length === 0) {
    return "No hay informacion interna suficiente para responder esta pregunta.";
  }

  const topics = detectTopics(query);
  const ragQuery = buildRagQuery(query, topics);
  const results: SearchResult[] = [];

  for (const entry of vectorBase) {
    const score = calculateRelevance(ragQuery, entry.content);
    if (score > 0) {
      results.push(applyTopicBoosts({ entry, score }, topics));
    }
  }

  if (results.length === 0) {
    return "No se encontro informacion interna suficiente para responder esta pregunta.";
  }

  results.sort((a, b) => b.score - a.score);
  const topResults = results.slice(0, topK);

  const context = topResults
    .map((result) => result.entry.content.substring(0, 900))
    .join("\n\n---\n\n");

  return context;
}

loadVectorBase();
