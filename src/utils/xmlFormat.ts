/** Devuelve true si el texto parece XML */
export const isXml = (text: string, contentType?: string): boolean => {
  if (contentType && (contentType.includes('xml') || contentType.includes('svg'))) return true
  return /^\s*<\?xml|^\s*<[a-zA-Z]/.test(text.trimStart()) && !/<html/i.test(text.slice(0, 200))
}

/** Pretty-print XML con indentación de 2 espacios */
export const formatXml = (xml: string): string => {
  try {
    const INDENT = '  '
    const formatted = xml.replace(/(>)(<)(\/*)/g, '$1\n$2$3')
    let pad = 0
    return formatted
      .split('\n')
      .map((line) => {
        const stripped = line.trim()
        if (!stripped) return ''
        let level = pad
        if (/^<\//.test(stripped)) { pad--; level = pad }
        else if (/^<[^!?/][^>]*[^/]>/.test(stripped) && !/<.*>.*<\//.test(stripped)) pad++
        return INDENT.repeat(Math.max(0, level)) + stripped
      })
      .filter(Boolean)
      .join('\n')
  } catch {
    return xml
  }
}
