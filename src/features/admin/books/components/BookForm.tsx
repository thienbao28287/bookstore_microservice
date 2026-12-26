import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactElement, ReactNode } from 'react'
import { Controller, useForm } from 'react-hook-form'
import type { ControllerFieldState, ControllerRenderProps } from 'react-hook-form'
import { Button } from '../../../../components/ui/Button'
import { Notice } from '../../../../components/ui/Feedback'
import { Input, Select } from '../../../../components/ui/Fields'
import type { SelectOption } from '../../../../components/ui/Fields'
import { Modal } from '../../../../components/ui/Surfaces'
import { bookSchema, bookStatus, statusLabels } from '../schemas/bookSchema'
import type { BookValues } from '../schemas/bookSchema'
import { bookError, saveBook } from '../services/adminBookService'
import type { AdminBook } from '../services/adminBookService'

interface FormProps {
  book?: AdminBook
  categories: SelectOption[]
  onClose: () => void
  onSaved: (message: string) => void
}

interface FieldProps {
  field: ControllerRenderProps<BookValues>
  fieldState: ControllerFieldState
}

function initialValues(book?: AdminBook): BookValues {
  return {
    title: book?.title ?? '',
    author: book?.author ?? '',
    isbn: book?.isbn ?? '',
    publisher: book?.publisher ?? '',
    publishedYear: String(book?.publishedYear ?? ''),
    description: book?.description ?? '',
    imageUrl: book?.imageUrl ?? '',
    price: String(book?.price ?? ''),
    listPrice: String(book?.listPrice ?? ''),
    stock: String(book?.stock ?? ''),
    pages: String(book?.pages ?? ''),
    dimensions: book?.dimensions ?? '',
    ageGroup: book?.ageGroup ?? '',
    categoryId: String(book?.categoryId ?? ''),
    status: book?.status ?? 'DRAFT',
  }
}

export function BookForm({ book, categories, onClose, onSaved }: FormProps): ReactNode {
  const { control, register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<BookValues>({
    resolver: zodResolver(bookSchema),
    defaultValues: initialValues(book),
  })

  async function submit(values: BookValues): Promise<void> {
    try {
      await saveBook(values, book?.id)
      onSaved(book ? 'Đã cập nhật sách.' : 'Đã thêm sách.')
    } catch (error: unknown) {
      setError('root', { message: bookError(error) })
    }
  }

  function input(name: keyof BookValues, label: string, required = false, numeric = false): ReactNode {
    return (
      <Controller name={name} control={control}
        render={({ field, fieldState }: FieldProps): ReactElement => (
          <Input id={'book-' + name} label={label} required={required} disabled={isSubmitting}
            inputMode={numeric ? 'numeric' : undefined} value={field.value} onChange={field.onChange}
            error={fieldState.error?.message} />
        )} />
    )
  }

  function select(name: 'categoryId' | 'status', label: string, options: SelectOption[]): ReactNode {
    return (
      <Controller name={name} control={control}
        render={({ field, fieldState }: FieldProps): ReactElement => (
          <Select id={'book-' + name} label={label} options={options} value={field.value}
            onChange={field.onChange} disabled={isSubmitting} error={fieldState.error?.message} />
        )} />
    )
  }

  return (
    <Modal title={book ? 'Sửa sách' : 'Thêm sách'} className="admin-book-dialog"
      onClose={(): void => { if (!isSubmitting) onClose() }}>
      <form className="admin-book-form" onSubmit={handleSubmit(submit)} noValidate>
        {input('title', 'Tên sách', true)}
        {input('author', 'Tác giả', true)}
        {select('categoryId', 'Danh mục', [{ value: '', label: 'Chưa phân loại' }, ...categories])}
        {select('status', 'Trạng thái', bookStatus.options.map((value: BookValues['status']): SelectOption =>
          ({ value, label: statusLabels[value] })))}
        {input('price', 'Giá bán (₫)', true, true)}
        {input('listPrice', 'Giá bìa (₫)', false, true)}
        {input('stock', 'Tồn kho', true, true)}
        {input('isbn', 'ISBN')}
        {input('publisher', 'Nhà xuất bản')}
        {input('publishedYear', 'Năm xuất bản', false, true)}
        {input('pages', 'Số trang', false, true)}
        {input('dimensions', 'Kích thước')}
        {input('ageGroup', 'Độ tuổi')}
        {input('imageUrl', 'Đường dẫn ảnh bìa')}
        <div className="field admin-book-description">
          <textarea id="book-description" className="field-control" rows={2} placeholder=" "
            disabled={isSubmitting} {...register('description')} />
          <label className="field-label" htmlFor="book-description">Mô tả</label>
        </div>
        {errors.root && <Notice tone="error">{errors.root.message}</Notice>}
        <div className="actions">
          <Button variant="outline" disabled={isSubmitting} onClick={onClose}>Hủy</Button>
          <Button loading={isSubmitting} type="submit">{book ? 'Lưu thay đổi' : 'Thêm sách'}</Button>
        </div>
      </form>
    </Modal>
  )
}
