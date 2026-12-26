import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { Controller, useForm } from 'react-hook-form'
import type { ControllerFieldState, ControllerRenderProps } from 'react-hook-form'
import { Button } from '../../../../components/ui/Button'
import { Checkbox } from '../../../../components/ui/Checkbox'
import { Notice } from '../../../../components/ui/Feedback'
import { Input } from '../../../../components/ui/Fields'
import { Modal } from '../../../../components/ui/Surfaces'
import { categorySchema } from '../schemas/categorySchema'
import type { CategoryValues } from '../schemas/categorySchema'
import { categoryError, deleteCategory, saveCategory } from '../services/categoryService'
import type { AdminCategory } from '../services/categoryService'

interface DialogProps {
  onClose: () => void
  onSaved: (message: string) => void
}

interface FieldProps {
  field: ControllerRenderProps<CategoryValues, 'name'>
  fieldState: ControllerFieldState
}

export function CategoryForm({ category, onClose, onSaved }: DialogProps & { category?: AdminCategory }): ReactNode {
  const { control, register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name ?? '',
      description: category?.description ?? '',
      active: category?.active ?? true,
    },
  })

  async function submit(values: CategoryValues): Promise<void> {
    try {
      await saveCategory(values, category?.id)
      onSaved(category ? 'Đã cập nhật danh mục.' : 'Đã thêm danh mục.')
    } catch (error: unknown) {
      setError('root', { message: categoryError(error, false) })
    }
  }

  return (
    <Modal title={category ? 'Sửa danh mục' : 'Thêm danh mục'} onClose={(): void => { if (!isSubmitting) onClose() }}>
      <form className="category-form" onSubmit={handleSubmit(submit)} noValidate>
        <Controller name="name" control={control}
          render={({ field, fieldState }: FieldProps): ReactElement => (
            <Input id="category-name" label="Tên danh mục" required value={field.value}
              onChange={field.onChange} error={fieldState.error?.message} disabled={isSubmitting} />
          )} />
        <div className="field">
          <textarea id="category-description" className="field-control" rows={3} placeholder=" "
            disabled={isSubmitting} {...register('description')} />
          <label className="field-label" htmlFor="category-description">Mô tả (tùy chọn)</label>
        </div>
        <Controller name="active" control={control}
          render={({ field }: { field: ControllerRenderProps<CategoryValues, 'active'> }): ReactElement => (
            <Checkbox id="category-active" label="Hiển thị trên cửa hàng" checked={field.value}
              onChange={field.onChange} disabled={isSubmitting} />
          )} />
        {errors.root && <Notice tone="error">{errors.root.message}</Notice>}
        <div className="actions">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>Hủy</Button>
          <Button type="submit" loading={isSubmitting}>{category ? 'Lưu thay đổi' : 'Thêm danh mục'}</Button>
        </div>
      </form>
    </Modal>
  )
}

export function DeleteCategory({ category, onClose, onSaved }: DialogProps & { category: AdminCategory }): ReactNode {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function confirm(): Promise<void> {
    if (pending || category.bookCount > 0) return
    setPending(true)
    try {
      await deleteCategory(category.id)
      onSaved('Đã xóa danh mục.')
    } catch (cause: unknown) {
      setError(categoryError(cause, true))
      setPending(false)
    }
  }

  return (
    <Modal title="Xóa danh mục" onClose={(): void => { if (!pending) onClose() }}>
      <div className="category-form">
        <p>Bạn có chắc muốn xóa danh mục <strong>{category.name}</strong>?</p>
        {error && <Notice tone="error">{error}</Notice>}
        <div className="actions">
          <Button variant="outline" disabled={pending} onClick={onClose}>Hủy</Button>
          <Button loading={pending} onClick={confirm}>Xác nhận xóa</Button>
        </div>
      </div>
    </Modal>
  )
}
