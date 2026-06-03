import type { EnvVariable } from '../types/environment'

/**
 * Reemplaza {{variable}} por su valor en el entorno activo.
 * Si la variable no existe, deja el placeholder intacto.
 */
export const interpolate = (text: string, variables: EnvVariable[]): string =>
  text.replace(/\{\{(\w+)\}\}/g, (match, key: string) => {
    const found = variables.find((v) => v.key === key)
    return found?.value ?? match
  })

/** Devuelve true si el texto contiene al menos un {{placeholder}} */
export const hasVariables = (text: string): boolean => /\{\{\w+\}\}/.test(text)

/** Devuelve los nombres de variables {{var}} que NO están definidas en el entorno */
export const unresolvedVars = (text: string, variables: EnvVariable[]): string[] => {
  const names = [...text.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1])
  const unique = [...new Set(names)]
  return unique.filter((name) => !variables.some((v) => v.key === name))
}
