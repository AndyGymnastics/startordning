import * as XLSX from "https://cdn.sheetjs.com/xlsx-0.20.3/package/xlsx.mjs";
import { createTeamItem } from "./queue-logic.js";

const BRANCH_MAP = {
  fristaende: "Fristående",
  fristående: "Fristående",
  frist: "Fristående",
  tumbling: "Tumbling",
  matta: "Tumbling",
  trampett: "Trampett",
  hopp: "Trampett"
};

function normalizeHeader(h) {
  return String(h || "").trim().toLowerCase();
}

function mapBranchName(raw) {
  const key = normalizeHeader(raw);
  return BRANCH_MAP[key] || String(raw || "").trim();
}

function isStartCol(h) {
  return ["startnummer", "startnr", "startordning", "nr", "start"].includes(normalizeHeader(h));
}

function isTeamCol(h) {
  return ["lag", "team", "förening", "forening", "trupp"].includes(normalizeHeader(h));
}

function isBranchCol(h) {
  return ["gren", "redskap", "branch", "discipline"].includes(normalizeHeader(h));
}

function isMatrixBranchCol(h) {
  const k = normalizeHeader(h);
  return Boolean(BRANCH_MAP[k]);
}

export function parseRowsToTeams(rows, mode = "auto") {
  const cleanedRows = (rows || []).filter(
    (r) => Array.isArray(r) && r.some((c) => String(c ?? "").trim() !== "")
  );
  if (cleanedRows.length === 0) return [];

  let headerIdx = 0;
  for (let i = 0; i < Math.min(cleanedRows.length, 8); i++) {
    const row = cleanedRows[i];
    const hasKnown = row.some(
      (c) => isStartCol(c) || isTeamCol(c) || isBranchCol(c) || isMatrixBranchCol(c)
    );
    if (hasKnown) {
      headerIdx = i;
      break;
    }
  }

  const headers = cleanedRows[headerIdx].map((h) => String(h ?? "").trim());
  const dataRows = cleanedRows.slice(headerIdx + 1);

  const matrixCols = headers
    .map((h, idx) => ({ idx, branch: mapBranchName(h), isMatrix: isMatrixBranchCol(h) }))
    .filter((x) => x.isMatrix);

  const detectedMode =
    mode === "auto"
      ? matrixCols.length >= 2
        ? "matrix"
        : "row"
      : mode;

  const startColIdx = headers.findIndex((h) => isStartCol(h));
  const teamColIdx = headers.findIndex((h) => isTeamCol(h));
  const branchColIdx = headers.findIndex((h) => isBranchCol(h));

  const teams = [];

  if (detectedMode === "matrix") {
    dataRows.forEach((row, rIdx) => {
      const rawStart = startColIdx >= 0 ? row[startColIdx] : rIdx + 1;
      const startOrder = Number.parseInt(String(rawStart ?? "").trim(), 10);

      for (const col of matrixCols) {
        const val = String(row[col.idx] ?? "").trim();
        if (val && val !== "/" && !/^\/+$/.test(val)) {
          teams.push(
            createTeamItem({
              name: val,
              branch: col.branch,
              startOrder: Number.isNaN(startOrder) ? rIdx + 1 : startOrder
            })
          );
        }
      }
    });
    return teams;
  }

  dataRows.forEach((row, rIdx) => {
    const name = String(row[teamColIdx >= 0 ? teamColIdx : 1] ?? "").trim();
    if (!name || /^\/+$/.test(name)) return;

    const rawStart = startColIdx >= 0 ? row[startColIdx] : row[0];
    const parsedStart = Number.parseInt(String(rawStart ?? "").trim(), 10);
    const branchRaw = branchColIdx >= 0 ? row[branchColIdx] : row[2] || "";

    teams.push(
      createTeamItem({
        name,
        branch: mapBranchName(branchRaw),
        startOrder: Number.isNaN(parsedStart) ? rIdx + 1 : parsedStart
      })
    );
  });

  return teams;
}

export async function parseExcelFile(file, mode = "auto") {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheet = workbook.SheetNames[0];
  const sheet = workbook.Sheets[firstSheet];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });
  return parseRowsToTeams(rows, mode);
}

export function parsePastedText(text, mode = "auto") {
  const wb = XLSX.read(text, { type: "string" });
  const firstSheet = wb.SheetNames[0];
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[firstSheet], { header: 1, defval: "" });
  return parseRowsToTeams(rows, mode);
}
