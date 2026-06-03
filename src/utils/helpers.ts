export interface KeyValuePair {
  id: string
  keyItem: string
  valueItem: string
}

export const convertKeyValueToObject = (keyPairs: KeyValuePair[]): Record<string, string> => {
  return [...keyPairs].reduce<Record<string, string>>((data, pair) => {
    if (pair.keyItem === '') return data
    return { ...data, [pair.keyItem]: pair.valueItem }
  }, {})
}
