import { faChevronDown } from '../../../../assets/icons'
import { faSliders } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { RadioGroup, RadioGroupItem } from '../../../../components/ui/RadioGroup'
import type { SelectOption } from '../../../../components/ui/Fields'
import { Button } from '../../../../components/ui/Button'
import { formatPrice } from '../../../../utils/formatPrice'

const priceRanges = [
  { min: 0, max: 100000 },
  { min: 100000, max: 200000 },
  { min: 200000, max: 300000 },
  { min: 300000, max: 500000 },
  { min: 500000, max: 1000000 },
  { min: 1000000, max: 2000000 },
  { min: 2000000, max: 3000000 },
  { min: 3000000, max: 0 },
]

function priceLabel(min: number, max: number): string {
  if (!min) return 'Giá dưới ' + formatPrice(max)
  if (!max) return 'Giá trên ' + formatPrice(min)
  return formatPrice(min) + ' – ' + formatPrice(max)
}

export interface Filters {
  query: string
  category: string
  minPrice: string
  maxPrice: string
  sort: string
}

interface BookFiltersProps {
  id: string
  filters: Filters
  categories: SelectOption[]
  collection: boolean
  onChange: (filters: Filters) => void
}

export function BookFilters({ id, filters, categories, collection, onChange }: BookFiltersProps): ReactNode {
  const [expanded, setExpanded] = useState(false)
  const [priceExpanded, setPriceExpanded] = useState(true)
  const options = [{ value: '', label: 'Tất cả sách' }, ...categories]

  function selectPrice(value: string): void {
    if (value === 'all') {
      onChange({ ...filters, minPrice: '', maxPrice: '' })
      return
    }
    const range = priceRanges.find((item: typeof priceRanges[number]): boolean => String(item.min) === value)
    if (!range) return
    // API tính cả hai đầu. Giá có tối đa hai chữ số thập phân.
    const minPrice = range.max ? String(range.min || '') : (range.min + 0.01).toFixed(2)
    const maxPrice = !range.max ? '' : range.max === 3000000 ? String(range.max) : (range.max - 0.01).toFixed(2)
    onChange({ ...filters, minPrice, maxPrice })
  }

  return (
    <aside className="catalog-sidebar" aria-label="Bộ lọc sách">
      <div className="filter-toggle">
        <Button variant="outline" expanded={expanded} onClick={(): void => setExpanded(!expanded)}>
          <FontAwesomeIcon icon={faSliders} /> Bộ lọc
        </Button>
      </div>
      <div className={expanded ? 'filter-panel filter-open' : 'filter-panel'}>
        <h2>Danh mục</h2>
        <nav aria-label="Thể loại sách">
          {options.map((option: SelectOption): ReactNode => (
            <button key={option.value} type="button"
              aria-pressed={!collection && filters.category === option.value}
              onClick={(): void => {
                setExpanded(false)
                onChange({ ...filters, category: option.value })
              }}>
              {option.label}
            </button>
          ))}
        </nav>
        {!collection && (
          <div className="book-filters">
            <h2>
              <button id={id + '-price-label'} type="button" className="price-toggle"
                aria-expanded={priceExpanded} aria-controls={id + '-price-options'}
                onClick={(): void => setPriceExpanded(!priceExpanded)}>
                Khoảng giá <FontAwesomeIcon icon={faChevronDown} />
              </button>
            </h2>
            <div id={id + '-price-options'} hidden={!priceExpanded}>
              <RadioGroup className="price-range" labelledBy={id + '-price-label'}
                value={filters.minPrice || filters.maxPrice ? String(Math.floor(Number(filters.minPrice))) : 'all'}
                onChange={selectPrice}>
                <RadioGroupItem value="all">Tất cả mức giá</RadioGroupItem>
                {priceRanges.map(({ min, max }: typeof priceRanges[number]): ReactNode => (
                  <RadioGroupItem key={min} value={String(min)}>
                    {priceLabel(min, max)}
                  </RadioGroupItem>
                ))}
              </RadioGroup>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
