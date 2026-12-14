// Lectura de datos externos (API, SSE y almacenamiento del dispositivo).
// Un campo obligatorio que falta lanza ContractError; uno opcional de otro tipo se ignora.

export class ContractError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ContractError";
  }
}

export type JsonObject = Record<string, unknown>;

export function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function requireObject(value: unknown, name: string): JsonObject {
  if (!isJsonObject(value)) throw new ContractError(`${name}: se esperaba un objeto`);
  return value;
}

/** Respuesta directa o envuelta en `{ data }` (vg-ms-incidentes desde la 2.94). */
export function unwrapData(payload: unknown): unknown {
  return isJsonObject(payload) && "data" in payload ? payload.data : payload;
}

export function requireString(data: JsonObject, key: string): string {
  const value = data[key];
  if (typeof value !== "string" || value === "") throw new ContractError(`${key}: falta o no es texto`);
  return value;
}

export function requireNumber(data: JsonObject, key: string): number {
  const value = optionalNumber(data, key);
  if (value === undefined) throw new ContractError(`${key}: falta o no es número`);
  return value;
}

export function optionalString(data: JsonObject, key: string): string | undefined {
  const value = data[key];
  return typeof value === "string" ? value : undefined;
}

export function optionalNumber(data: JsonObject, key: string): number | undefined {
  const value = data[key];
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

export function optionalObject(data: JsonObject, key: string): JsonObject | undefined {
  const value = data[key];
  return isJsonObject(value) ? value : undefined;
}

export function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

export function parseList<T>(value: unknown, parse: (item: unknown) => T, name: string): T[] {
  if (!Array.isArray(value)) throw new ContractError(`${name}: se esperaba una lista`);
  return value.map((item: unknown) => parse(item));
}
