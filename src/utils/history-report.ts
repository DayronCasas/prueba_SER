import { File, Paths } from "expo-file-system";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

/** Nombre base del archivo: Reporte_Alertas_AAAA-MM-DD. */
export function reportFilename(date = new Date()): string {
  return `Reporte_Alertas_${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

async function shareFile(uri: string, mimeType: string, UTI?: string) {
  if (!(await Sharing.isAvailableAsync())) throw new Error("No se puede compartir el archivo en este dispositivo.");
  await Sharing.shareAsync(uri, { mimeType, UTI, dialogTitle: "Compartir reporte de alertas" });
}

/** Web: descarga el CSV. Móvil: lo guarda en caché y abre el menú de compartir. */
export async function shareReportCsv(csv: string, filename: string) {
  if (typeof document !== "undefined") {
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    return;
  }
  const file = new File(Paths.cache, `${filename}.csv`);
  file.write(csv);
  await shareFile(file.uri, "text/csv");
}

/**
 * Web: imprime en `printWindow`, abierta antes de cualquier await para que el navegador no la bloquee.
 * Móvil: genera el PDF (A4 horizontal) y abre el menú de compartir.
 */
export async function shareReportPdf(html: string, filename: string, printWindow: Window | null) {
  if (typeof document !== "undefined") {
    if (!printWindow) throw new Error("No se pudo abrir el reporte.");
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();
    return;
  }
  const { uri } = await Print.printToFileAsync({ html, width: 842, height: 595 });
  const file = new File(Paths.cache, `${filename}.pdf`);
  if (file.exists) file.delete();
  new File(uri).copy(file);
  await shareFile(file.uri, "application/pdf", "com.adobe.pdf");
}
