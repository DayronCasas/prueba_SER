/** Error de carga de una pantalla: sin conexión o cualquier otro fallo. */
export interface LoadError {
  isOffline: boolean;
  message: string;
}
