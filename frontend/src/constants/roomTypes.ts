import type { Acomodacion, TipoHabitacion } from "../services/api";

/**
 * Matriz de reglas tipo de habitación -> acomodaciones permitidas.
 * Espejo de la validación del backend (StoreTipoHabitacionRequest y constraint valid_acomodacion).
 */
export const ACOMODACIONES_POR_TIPO: Record<TipoHabitacion, Acomodacion[]> = {
  ESTANDAR: ["SENCILLA", "DOBLE"],
  JUNIOR: ["TRIPLE", "CUADRUPLE"],
  SUITE: ["SENCILLA", "DOBLE", "TRIPLE"],
};

export const TIPOS_HABITACION: TipoHabitacion[] = ["ESTANDAR", "JUNIOR", "SUITE"];

export const TIPO_LABEL: Record<TipoHabitacion, string> = {
  ESTANDAR: "Estándar",
  JUNIOR: "Junior",
  SUITE: "Suite",
};
