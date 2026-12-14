import type { CitizenAlert } from "@/src/types";
import { REPORT_COLUMNS, reportCsv, reportHtml, reportRows } from "@/src/utils/alert-report";

const alert: CitizenAlert = {
  id: "a-1",
  reporterUserId: "u-1",
  emergencyType: "SALUD",
  status: "PENDIENTE",
  priority: "ALTA",
  createdAt: "2026-11-29T10:05:00",
  location: { latitude: -13.07, longitude: -76.38 },
  evidence: [{ type: "TEXTO", content: "Persona desmayada" }, { type: "FOTO", content: "http://x/y.jpg" }],
};

describe("reporte de alertas", () => {
  it("arma una fila legible por alerta", () => {
    const [row] = reportRows([alert], { id: "u-1", dni: "1", firstName: "Ana", lastName: "Pérez" });
    expect(row).toEqual(["2026-11-29 10:05", "Ana Pérez", "Salud", "Persona desmayada", "-13.07, -76.38"]);
  });

  it("el CSV neutraliza fórmulas y escapa comillas", () => {
    const csv = reportCsv([["=1+1", 'dijo "hola"', "x", "y", "z"]]);
    expect(csv.startsWith("﻿")).toBe(true);
    expect(csv).toContain(`"'=1+1","dijo ""hola"""`);
    expect(csv.slice(1).split("\r\n")[0]).toBe(REPORT_COLUMNS.map((c) => `"${c}"`).join(","));
  });

  it("el HTML escapa el contenido", () => {
    expect(reportHtml([["<b>", "a", "b", "c", "d"]], "Ana", "Estado: TODOS")).toContain("<td>&lt;b&gt;</td>");
  });
});
