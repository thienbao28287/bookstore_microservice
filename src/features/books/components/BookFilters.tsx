import type { ReactNode } from 'react'
import { Input } from '../../../components/ui/Fields'
import { Combobox } from '../../../components/ui/Combobox'
import { Checkbox } from '../../../components/ui/Checkbox'
import type { SelectOption } from '../../../components/ui/Fields'
import { Button } from '../../../components/ui/Button'

export interface Filters {
  query: string
  category: string
  inStock: boolean
}

interface BookFiltersProps {
  id: string
  filters: Filters
  categories: SelectOption[]
  onChange: (filters: Filters) => void
}

export function BookFilters({ id, filters, categories, onChange }: BookFiltersProps): ReactNode {
  return (
    <div className="book-filters" role="search">
      <Input id={id + '-search'} type="search" label="Search books" placeholder="Search books" value={filters.query}
        onChange={(query: string): void => onChange({ ...filters, query })} />
      <Combobox id={id + '-category'} label="Category" value={filters.category} options={categories}
        placeholder="All categories" emptyMessage="No categories found."
        onChange={(category: string): void => onChange({ ...filters, category })} />
      <Checkbox id={id + '-in-stock'} label="In stock only" checked={filters.inStock}
        onChange={(inStock: boolean): void => onChange({ ...filters, inStock })} />
      <Button variant="outline" onClick={(): void => onChange({ query: '', category: '', inStock: false })}>
        Reset
      </Button>
    </div>
  )
}
