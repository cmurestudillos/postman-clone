export interface EnvVariable {
  id: string
  key: string
  value: string
}

export interface Environment {
  id: string
  name: string
  variables: EnvVariable[]
}
