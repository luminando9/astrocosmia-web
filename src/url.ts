/** Dirección de una ruta de la web, que empieza por '/', también si no se publica en la raíz del dominio (`base`). */
export const siteUrl = (path: string): string => import.meta.env.BASE_URL.replace(/\/+$/, '') + path;
