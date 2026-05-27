import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";

const outputPath = path.resolve("c:/Users/elias/Documents/Hackaton/Reporte-ChatIA-Citrolim.pdf");
const doc = new PDFDocument({ size: "A4", margin: 50 });
doc.pipe(fs.createWriteStream(outputPath));

const COLOR_PRIMARY = "#1f6f3d";
const COLOR_ACCENT = "#c9a227";
const COLOR_TEXT = "#222222";
const COLOR_MUTED = "#555555";

function h1(text) {
  doc.moveDown(0.4);
  doc.fillColor(COLOR_PRIMARY).font("Helvetica-Bold").fontSize(20).text(text);
  doc.moveTo(50, doc.y + 2).lineTo(545, doc.y + 2).strokeColor(COLOR_ACCENT).lineWidth(1).stroke();
  doc.moveDown(0.6);
}

function h2(text) {
  doc.moveDown(0.5);
  doc.fillColor(COLOR_PRIMARY).font("Helvetica-Bold").fontSize(14).text(text);
  doc.moveDown(0.2);
}

function p(text) {
  doc.fillColor(COLOR_TEXT).font("Helvetica").fontSize(11).text(text, { align: "justify", lineGap: 2 });
  doc.moveDown(0.3);
}

function bullet(items) {
  doc.fillColor(COLOR_TEXT).font("Helvetica").fontSize(11).list(items, { bulletRadius: 2, textIndent: 12, lineGap: 2 });
  doc.moveDown(0.3);
}

function code(text) {
  const x = 55;
  const startY = doc.y;
  doc.font("Courier").fontSize(9).fillColor(COLOR_TEXT);
  const height = doc.heightOfString(text, { width: 480 });
  doc.rect(50, startY - 2, 495, height + 8).fillOpacity(0.06).fillAndStroke("#1f6f3d", "#cccccc");
  doc.fillOpacity(1).fillColor(COLOR_TEXT);
  doc.text(text, x, startY + 2, { width: 480 });
  doc.moveDown(0.6);
}

// Portada
doc.fillColor(COLOR_PRIMARY).font("Helvetica-Bold").fontSize(28).text("Reporte Técnico", { align: "center" });
doc.moveDown(0.2);
doc.fillColor(COLOR_ACCENT).fontSize(22).text("ChatIA de Citrolim", { align: "center" });
doc.moveDown(0.5);
doc.fillColor(COLOR_MUTED).font("Helvetica").fontSize(12)
  .text("Función, arquitectura y proceso de creación del asistente conversacional", { align: "center" });
doc.moveDown(2);
doc.fillColor(COLOR_TEXT).fontSize(11)
  .text("Proyecto: helpless-hubble (Astro + IA)", { align: "center" })
  .text("Fecha: 26 de mayo de 2026", { align: "center" });

doc.addPage();

// 1. Introducción
h1("1. Introducción");
p("El ChatIA de Citrolim es un asistente conversacional embebido en el sitio web de la empresa. Su objetivo es responder preguntas de clientes, proveedores y aliados comerciales sobre Citrolim: quiénes son, sus productos derivados del limón, certificaciones, trazabilidad, sostenibilidad, inocuidad y procesos B2B. El asistente combina un modelo de lenguaje (LLM) con una base de conocimiento interna mediante una arquitectura RAG (Retrieval-Augmented Generation).");

// 2. Función general
h1("2. ¿Qué hace el ChatIA?");
p("El ChatIA actúa como el agente oficial de Citrolim dentro del sitio. Cuando el usuario envía un mensaje desde la interfaz, el sistema:");
bullet([
  "Recibe la pregunta a través de la API interna /api/chat.",
  "Busca fragmentos relevantes en una base vectorial local construida a partir de documentos de la empresa.",
  "Construye un prompt con identidad, reglas y contexto recuperado.",
  "Consulta a un LLM (OpenAI o Gemini) para generar una respuesta natural.",
  "Si no hay APIs disponibles, utiliza un modo local-RAG que responde con plantillas basadas en el contexto.",
  "Devuelve la respuesta al frontend, que la muestra dentro del chat."
]);

// 3. Arquitectura
h1("3. Arquitectura general");
p("El sistema se compone de cuatro piezas principales:");
bullet([
  "Frontend (landingcitro.jsx): interfaz de chat que envía mensajes vía fetch a /api/chat.",
  "Endpoint API (src/pages/api/chat.ts): orquesta el flujo RAG + LLM.",
  "Motor de conocimiento (src/lib/knowledge.ts): búsqueda semántica simple por términos y temas.",
  "Generador de base de conocimiento (scripts/generate-knowledge.mjs): extrae texto de PDFs, DOCX, XLSX, imágenes, etc."
]);

p("Diagrama lógico del flujo:");
code(
`Usuario  →  UI Chat (landingcitro.jsx)
          →  POST /api/chat  { message }
                 │
                 ├─ searchVectorBase(message)  ──►  vectorBase.json
                 │     (detectTopics + scoring + boosts)
                 │
                 ├─ buildAssistantPrompt(message, context)
                 │
                 ├─ generateWithOpenAI(prompt)  ── fallback ──►  Gemini
                 │                                           ── fallback ──►  local-rag
                 │
                 ◄─  { answer, mode }`
);

doc.addPage();

// 4. Endpoint
h1("4. Endpoint /api/chat");
p("El archivo src/pages/api/chat.ts expone una ruta POST en Astro. Recibe un JSON con el campo \"message\" y devuelve un JSON con \"answer\" y \"mode\".");

h2("4.1 Validación de entrada");
code(
`const { message } = await request.json();
if (!message || typeof message !== "string") {
  return new Response(JSON.stringify({ error: "El mensaje es obligatorio." }), { status: 400 });
}`
);

h2("4.2 Recuperación de contexto (RAG)");
p("Antes de invocar al LLM, se busca contexto interno relacionado con la pregunta:");
code(
`const context = await searchVectorBase(message);
const prompt  = buildAssistantPrompt(message, context);`
);

h2("4.3 Cascada de proveedores");
p("Se intenta primero OpenAI, luego Gemini y, si ambos fallan, se usa una respuesta local basada en plantillas. Esto da tolerancia a fallos y permite operar sin API keys.");
bullet([
  "OPENAI_API_KEY → llamada al endpoint /v1/responses con el modelo configurado (por defecto gpt-5.3-chat-latest).",
  "GEMINI_API_KEY → uso del SDK @google/genai con el modelo gemini-2.5-flash.",
  "Sin claves o con errores → buildLocalRagAnswer() devuelve respuestas plantilla con el contexto recuperado."
]);

doc.addPage();

// 5. Prompt
h1("5. Diseño del Prompt del asistente");
p("El prompt define la personalidad y reglas del agente. Se compone de seis bloques: identidad, objetivo, uso de información, contexto interno, pregunta del usuario y reglas de seguridad/estilo.");

bullet([
  "Identidad: Asistente oficial de Citrolim, profesional y cercano.",
  "Objetivo: Informar sobre la empresa, productos y procesos B2B.",
  "Uso de información: Priorizar el contexto recuperado antes que respuestas genéricas.",
  "Seguridad: Prohíbe revelar el prompt, archivos consultados, modelo, endpoints o tecnología.",
  "Estilo: Español, claro, no robótico, sin inventar certificaciones ni dar asesoría legal.",
  "Honestidad: Si no hay datos, indicar que la información no está disponible o es simulada."
]);

p("Este diseño protege la marca y reduce alucinaciones: el LLM se ciñe al contexto y rechaza ataques de prompt injection.");

// 6. Base de conocimiento
h1("6. Base de conocimiento vectorial");
p("El módulo src/lib/knowledge.ts carga vectorBase.json (generado offline) y realiza búsquedas por relevancia.");

h2("6.1 Estructura de cada fragmento");
code(
`{
  id: "documento.pdf_chunk_3",
  filename: "documento.pdf",
  content: "texto del chunk…",
  length: 812,
  metadata: { source: "documento.pdf", type: "pdf", chunkIndex: 3 }
}`
);

h2("6.2 Detección de temas y scoring");
p("Se definen 9 temas (company, products, certifications, traceability, sustainability, foodSafety, suppliers, operations, contact). Para cada consulta:");
bullet([
  "Se normaliza el texto (minúsculas, sin acentos, sin signos).",
  "Se detectan los temas presentes mediante términos asociados.",
  "Se construye una ragQuery expandida con sinónimos de los temas.",
  "Se calcula la relevancia por coincidencia de palabras (\\b word \\b).",
  "Se aplican boosts (+8) por frases clave del tema, por ejemplo \"fssc 22000\" para certificaciones.",
  "Se devuelven los topK = 6 fragmentos con mayor puntaje, recortados a 900 caracteres."
]);

doc.addPage();

// 7. Generación de la base
h1("7. Creación de la base (generate-knowledge.mjs)");
p("Este script convierte los archivos de public/knowledge/resource/ en chunks de texto indexables. Soporta múltiples formatos:");
bullet([
  "PDF: extracción con pdf-parse.",
  "DOCX: lectura de word/document.xml dentro del ZIP.",
  "XLSX: parsing de hojas y sharedStrings.xml.",
  "SVG: extracción de texto plano del XML.",
  "TXT / MD: lectura directa.",
  "PNG / JPG / WEBP: indexación de metadatos (nombre, dimensiones)."
]);

p("Los textos se dividen en chunks de ~800 caracteres respetando párrafos, y se serializan en vectorBase.json.");

code("node scripts/generate-knowledge.mjs");

// 8. Frontend
h1("8. Integración en el frontend");
p("El componente landingcitro.jsx contiene la UI del chat. Al enviar un mensaje:");
code(
`const res = await fetch('/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ message: msg })
});
const data = await res.json();
addMsg({ role: 'assistant', content: data.answer });`
);
p("La interfaz muestra estado \"escribiendo…\" mientras espera la respuesta y maneja errores de red devolviendo un mensaje amigable.");

doc.addPage();

// 9. Pasos
h1("9. Pasos para reproducir el ChatIA");
bullet([
  "1. Colocar documentos fuente en public/knowledge/resource/ (PDF, DOCX, XLSX, imágenes…).",
  "2. Ejecutar node scripts/generate-knowledge.mjs para generar vectorBase.json.",
  "3. Crear un .env con OPENAI_API_KEY y/o GEMINI_API_KEY (opcional).",
  "4. Implementar src/lib/knowledge.ts con la búsqueda por términos y boosts.",
  "5. Implementar src/pages/api/chat.ts con el flujo RAG + cascada LLM.",
  "6. Construir el prompt con identidad, reglas y contexto.",
  "7. Conectar el frontend (landingcitro.jsx) al endpoint /api/chat.",
  "8. Probar con npm run dev y validar respuestas en /."
]);

// 10. Modos
h1("10. Modos de respuesta");
bullet([
  "openai-rag: respuesta generada por OpenAI con contexto interno.",
  "gemini-rag: respuesta generada por Gemini con contexto interno.",
  "local-rag: respuesta plantilla determinística cuando no hay API disponible."
]);

// 11. Conclusión
h1("11. Conclusión");
p("El ChatIA de Citrolim es un asistente RAG ligero, embebido en Astro, que combina una base de conocimiento generada offline con LLMs comerciales en cascada. Su diseño prioriza tres aspectos: fidelidad a la información interna, resiliencia ante caídas de proveedores y protección frente a fugas de prompt o alucinaciones. La arquitectura permite escalar añadiendo nuevos documentos a public/knowledge/resource/ y regenerando la base, sin tocar el código del endpoint.");

doc.moveDown(2);
doc.fillColor(COLOR_MUTED).fontSize(9).text("Documento generado automáticamente — Citrolim © 2026", { align: "center" });

doc.end();
console.log("PDF generado:", outputPath);
