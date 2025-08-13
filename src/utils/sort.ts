import { Product } from '../types/product'

export type SortKey = 'NAME_ASC' | 'NAME_DESC' | 'COUNT_ASC' | 'COUNT_DESC' | 'DEFAULT'

export const sortProducts = (items: Product[], sort: SortKey) => {
  const byNameThenCount = [...items].sort((a, b) => {
    const name = a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
    if (name !== 0) return name
    return a.count - b.count
  })
  switch (sort) {
    case 'DEFAULT': return byNameThenCount
    case 'NAME_ASC': return [...items].sort((a,b) => a.name.localeCompare(b.name))
    case 'NAME_DESC': return [...items].sort((a,b) => b.name.localeCompare(a.name))
    case 'COUNT_ASC': return [...items].sort((a,b) => a.count - b.count)
    case 'COUNT_DESC': return [...items].sort((a,b) => b.count - a.count)
    default: return byNameThenCount
  }
}
