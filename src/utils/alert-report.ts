import { EMERGENCY_CONFIG, findEmergencyKey } from "@/src/constants/emergency-config";
import { Theme } from "@/src/constants/theme";
import type { CitizenAlert, UserProfileResponse } from "@/src/types";

export const REPORT_COLUMNS = ["Fecha de la alerta", "Ciudadano", "Tipo de alerta", "Descripción", "Ubicación"];

export function reportRows(alerts: CitizenAlert[], profile: UserProfileResponse | null): string[][] {
  return alerts.map((alert) => {
    const date = alert.createdAt ? new Date(alert.createdAt) : null;
    const formattedDate = date && !Number.isNaN(date.getTime())
      ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`
      : alert.createdAt || "—";
    const name = profile && alert.reporterUserId === profile.id
      ? `${profile.firstName ?? ""} ${profile.lastName ?? ""}`.trim()
      : "";
    const key = findEmergencyKey(alert.emergencyType);
    const location = alert.location;
    const coordinates = location && Number.isFinite(location.latitude) && Number.isFinite(location.longitude)
      ? `${location.latitude}, ${location.longitude}` : "";
    return [formattedDate, name || alert.reporterUserId || "—", (key && EMERGENCY_CONFIG[key].label) || alert.emergencyType || "—",
      alert.evidence?.filter((item) => item.type?.toUpperCase() === "TEXTO").map((item) => item.content).filter(Boolean).join("; ") || "—",
      location?.address || coordinates || "—"];
  });
}

const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export function reportCsv(rows: string[][]): string {
  return "﻿" + [REPORT_COLUMNS, ...rows].map((row) => row.map((value) => {
    const safe = /^[\s]*[=+@\-\t\r]/.test(value) ? `'${value}` : value;
    return `"${safe.replace(/"/g, '""')}"`;
  }).join(",")).join("\r\n");
}

export function reportHtml(rows: string[][], author: string, filters: string): string {
  const { report } = Theme;
  const columns = REPORT_COLUMNS.map((column) => `<th>${escapeHtml(column)}</th>`).join("");
  const body = rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("");
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    @page { size: A4 landscape; margin: 15mm; }
    body { font-family: Arial, sans-serif; color: ${report.text}; font-size: 10px; }
    header { background: ${report.accent}; color: ${Theme.colors.textOnDark}; padding: 18px; }
    h1 { font-size: 19px; margin: 4px 0; } header p { margin: 4px 0; }
    .meta { margin: 14px 0; color: ${report.muted}; } table { border-collapse: collapse; width: 100%; table-layout: fixed; }
    th { background: ${report.accent}; color: ${Theme.colors.textOnDark}; text-align: left; } th, td { padding: 7px; overflow-wrap: anywhere; vertical-align: top; }
    tr { page-break-inside: avoid; } tbody tr:nth-child(even) { background: ${report.stripe}; }
    footer { margin-top: 20px; border-top: 1px solid ${report.border}; padding-top: 8px; color: ${report.subtle}; }
    </style></head><body><header><strong>Cañete Seguro</strong><h1>Reporte de Alertas</h1><p>Sistema de Gestión de Seguridad Ciudadana</p></header>
    <div class="meta">Generado: ${escapeHtml(new Date().toLocaleString("es-PE"))} · Por: ${escapeHtml(author)}<br>Filtros — ${escapeHtml(filters)} · Total: ${rows.length}</div>
    <table><thead><tr>${columns}</tr></thead><tbody>${body}</tbody></table><footer>Cañete Seguro · Sistema de Gestión de Seguridad Ciudadana</footer></body></html>`;
}
