import type { AuthConfig } from '../types/auth'

export const buildAuthHeaders = (auth: AuthConfig): Record<string, string> => {
  switch (auth.type) {
    case 'bearer':
      if (auth.bearerToken?.trim())
        return { Authorization: `Bearer ${auth.bearerToken.trim()}` }
      break
    case 'basic': {
      const user = auth.basicUsername ?? ''
      const pass = auth.basicPassword ?? ''
      if (user || pass)
        return { Authorization: `Basic ${btoa(`${user}:${pass}`)}` }
      break
    }
    case 'apikey':
      if (auth.apiKeyName?.trim() && auth.apiKeyLocation === 'header')
        return { [auth.apiKeyName.trim()]: auth.apiKeyValue ?? '' }
      break
  }
  return {}
}

export const buildAuthQuery = (auth: AuthConfig): Record<string, string> => {
  if (
    auth.type === 'apikey' &&
    auth.apiKeyName?.trim() &&
    auth.apiKeyLocation === 'query'
  ) {
    return { [auth.apiKeyName.trim()]: auth.apiKeyValue ?? '' }
  }
  return {}
}
