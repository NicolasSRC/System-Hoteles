/** Convierte un nombre en formato Título (cada palabra con inicial mayúscula). */
export const capitalizeName = (name: string): string =>
  name
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");

/** Convierte un valor de enum (ej. SENCILLA) a etiqueta legible (Sencilla). */
export const formatEnum = (value: string): string =>
  value.charAt(0) + value.slice(1).toLowerCase();
