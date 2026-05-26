/**
 * Script para generar vectorBase.json con contenido extraido de recursos.
 * Uso: node scripts/generate-knowledge.mjs
 */

import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import { fileURLToPath } from "url";
import { createRequire } from "module";
const _require = createRequire(import.meta.url);
const pdfParse = _require("pdf-parse");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const resourceDir = path.resolve(__dirname, "../public/knowledge/resource");
const outputFile = path.resolve(__dirname, "../public/knowledge/vectorBase.json");
const CHUNK_SIZE = 800; // caracteres por chunk
const SUPPORTED_EXTENSIONS = new Set([
  ".pdf",
  ".docx",
  ".xlsx",
  ".svg",
  ".txt",
  ".md",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
]);

function chunkText(text, chunkSize = CHUNK_SIZE) {
  const paragraphs = text.split(/\n{2,}/);
  const chunks = [];
  let current = "";

  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trim();
    if (!trimmed) continue;

    if ((current + "\n\n" + trimmed).length > chunkSize && current.length > 0) {
      chunks.push(current.trim());
      current = trimmed;
    } else {
      current = current ? current + "\n\n" + trimmed : trimmed;
    }
  }

  if (current.trim()) {
    chunks.push(current.trim());
  }

  return chunks;
}

async function extractPdfText(filePath) {
  const buffer = fs.readFileSync(filePath);
  try {
    const data = await pdfParse(buffer);
    return data.text || "";
  } catch (err) {
    console.warn(`⚠️  No se pudo parsear ${path.basename(filePath)}: ${err.message}`);
    return "";
  }
}

function decodeXmlEntities(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_match, code) => String.fromCharCode(Number(code)));
}

function xmlToText(xml) {
  return decodeXmlEntities(
    xml
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  );
}

function readZipEntry(filePath, entryPath) {
  try {
    return execFileSync("unzip", ["-p", filePath, entryPath], {
      encoding: "utf-8",
      maxBuffer: 20 * 1024 * 1024,
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch (_err) {
    return "";
  }
}

function listZipEntries(filePath) {
  try {
    return execFileSync("unzip", ["-Z1", filePath], {
      encoding: "utf-8",
      maxBuffer: 5 * 1024 * 1024,
      stdio: ["ignore", "pipe", "ignore"],
    })
      .split("\n")
      .map((entry) => entry.trim())
      .filter(Boolean);
  } catch (_err) {
    return [];
  }
}

function extractDocxText(filePath) {
  const documentXml = readZipEntry(filePath, "word/document.xml");
  return xmlToText(documentXml);
}

function extractXlsxText(filePath) {
  const entries = listZipEntries(filePath);
  const sharedStringsXml = readZipEntry(filePath, "xl/sharedStrings.xml");
  const sharedStrings = (sharedStringsXml.match(/<si[\s\S]*?<\/si>/g) || []).map((item) =>
    xmlToText(item),
  );

  const sheetTexts = entries
    .filter((entry) => /^xl\/worksheets\/sheet\d+\.xml$/.test(entry))
    .map((entry) => {
      const sheetXml = readZipEntry(filePath, entry);
      const rows = sheetXml.match(/<row[\s\S]*?<\/row>/g) || [];

      return rows
        .map((row) => {
          const cells = row.match(/<c[\s\S]*?<\/c>/g) || [];
          return cells
            .map((cell) => {
              const value = cell.match(/<v>([\s\S]*?)<\/v>/)?.[1] || "";
              const isSharedString = /\st="s"/.test(cell);
              const inlineString = cell.match(/<is>([\s\S]*?)<\/is>/)?.[1] || "";

              if (isSharedString) {
                return sharedStrings[Number(value)] || "";
              }

              if (inlineString) {
                return xmlToText(inlineString);
              }

              return decodeXmlEntities(value).trim();
            })
            .filter(Boolean)
            .join(" | ");
        })
        .filter(Boolean)
        .join("\n");
    })
    .filter(Boolean);

  return sheetTexts.join("\n\n");
}

function extractSvgText(filePath) {
  const svg = fs.readFileSync(filePath, "utf-8");
  return xmlToText(svg);
}

function getPngDimensions(buffer) {
  const pngSignature = "89504e470d0a1a0a";
  if (buffer.subarray(0, 8).toString("hex") !== pngSignature) {
    return null;
  }

  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  };
}

function getImageMetadata(filePath) {
  const buffer = fs.readFileSync(filePath);
  const extension = path.extname(filePath).toLowerCase();
  const stats = fs.statSync(filePath);
  const dimensions = extension === ".png" ? getPngDimensions(buffer) : null;

  return {
    bytes: stats.size,
    extension: extension.slice(1),
    dimensions,
  };
}

function extractImageIndexText(filePath) {
  const file = path.basename(filePath);
  const name = path.basename(filePath, path.extname(filePath)).replace(/[-_]/g, " ");
  const image = getImageMetadata(filePath);
  const dimensions = image.dimensions
    ? ` Dimensiones: ${image.dimensions.width}x${image.dimensions.height}.`
    : "";

  return [
    `Recurso visual de Citrolim: ${name}.`,
    `Archivo de imagen ${image.extension.toUpperCase()} llamado ${file}.${dimensions}`,
    "Contenido visual preparado para indexacion; para leer texto dentro de la imagen se requiere conectar OCR o un modelo de vision.",
  ].join(" ");
}

async function extractResourceText(filePath) {
  const extension = path.extname(filePath).toLowerCase();

  if (extension === ".pdf") {
    return {
      text: await extractPdfText(filePath),
      type: "pdf",
      extractMode: "pdf-text",
    };
  }

  if (extension === ".docx") {
    return {
      text: extractDocxText(filePath),
      type: "document",
      extractMode: "docx-xml",
    };
  }

  if (extension === ".xlsx") {
    return {
      text: extractXlsxText(filePath),
      type: "spreadsheet",
      extractMode: "xlsx-xml",
    };
  }

  if (extension === ".svg") {
    return {
      text: extractSvgText(filePath),
      type: "vector-image",
      extractMode: "svg-text",
    };
  }

  if (extension === ".txt" || extension === ".md") {
    return {
      text: fs.readFileSync(filePath, "utf-8"),
      type: "text",
      extractMode: "plain-text",
    };
  }

  if ([".png", ".jpg", ".jpeg", ".webp"].includes(extension)) {
    return {
      text: extractImageIndexText(filePath),
      type: "image",
      extractMode: "image-metadata",
      image: getImageMetadata(filePath),
    };
  }

  return {
    text: "",
    type: "unsupported",
    extractMode: "none",
  };
}

async function main() {
  console.log("🔍 Leyendo recursos desde:", resourceDir);

  if (!fs.existsSync(resourceDir)) {
    console.error("❌ No existe la carpeta resource:", resourceDir);
    process.exit(1);
  }

  const files = fs
    .readdirSync(resourceDir)
    .filter((file) => SUPPORTED_EXTENSIONS.has(path.extname(file).toLowerCase()))
    .sort((a, b) => a.localeCompare(b));
  console.log(`📄 Encontrados ${files.length} recursos soportados\n`);

  const entries = [];

  for (const file of files) {
    const filePath = path.join(resourceDir, file);
    console.log(`📖 Procesando: ${file}`);

    const resource = await extractResourceText(filePath);
    const text = resource.text;

    if (!text.trim()) {
      console.warn(`   ⚠️  Sin contenido extraido\n`);
      continue;
    }

    const chunks = chunkText(text);
    console.log(`   ✅ ${chunks.length} chunks generados\n`);

    for (let i = 0; i < chunks.length; i++) {
      entries.push({
        id: `${file}_chunk_${i}`,
        filename: file,
        content: chunks[i],
        length: chunks[i].length,
        metadata: {
          source: file,
          type: resource.type,
          extractMode: resource.extractMode,
          chunkIndex: i,
          ...(resource.image ? { image: resource.image } : {}),
        },
      });
    }
  }

  fs.writeFileSync(outputFile, JSON.stringify(entries, null, 2), "utf-8");

  console.log(`\n✅ vectorBase.json generado con ${entries.length} chunks`);
  console.log(`📁 Guardado en: ${outputFile}`);
}

main().catch((err) => {
  console.error("❌ Error:", err);
  process.exit(1);
});
