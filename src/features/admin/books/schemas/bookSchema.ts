import { z } from 'zod'

export const bookStatus = z.enum(['DRAFT', 'ACTIVE', 'INACTIVE'])
export const statusLabels = {
  DRAFT: 'Bản nháp',
  ACTIVE: 'Đang bán',
  INACTIVE: 'Ngừng kinh doanh',
}

export const money = z.string().regex(/^\d{1,10}(\.\d{1,2})?$/, 'Nhập giá không âm, tối đa 2 chữ số thập phân')
export const integer = z.string().regex(/^\d+$/, 'Nhập số nguyên không âm')
  .refine((value: string): boolean => Number(value) <= 2147483647, 'Giá trị quá lớn')

export const bookSchema = z.object({
  title: z.string().trim().min(1, 'Vui lòng nhập tên sách').max(250, 'Tên sách tối đa 250 ký tự'),
  author: z.string().trim().min(1, 'Vui lòng nhập tác giả').max(160, 'Tác giả tối đa 160 ký tự'),
  isbn: z.string().trim().toUpperCase().regex(/^$|^[0-9X-]{10,17}$/, 'ISBN không hợp lệ'),
  publisher: z.string().trim().max(160, 'Nhà xuất bản tối đa 160 ký tự'),
  publishedYear: z.string().refine((value: string): boolean =>
    !value || /^\d{4}$/.test(value) && Number(value) >= 1000 && Number(value) <= 2100, 'Năm xuất bản từ 1000 đến 2100'),
  description: z.string().trim(),
  imageUrl: z.string().trim().max(1000, 'Đường dẫn ảnh tối đa 1000 ký tự'),
  price: money,
  listPrice: money.or(z.literal('')),
  stock: integer,
  pages: integer.refine((value: string): boolean => Number(value) > 0, 'Số trang phải lớn hơn 0').or(z.literal('')),
  dimensions: z.string().trim().max(40, 'Kích thước tối đa 40 ký tự'),
  ageGroup: z.string().trim().max(60, 'Độ tuổi tối đa 60 ký tự'),
  categoryId: z.string(),
  status: bookStatus,
}).refine((values: { price: string; listPrice: string }): boolean =>
  !values.listPrice || Number(values.listPrice) >= Number(values.price), {
  path: ['listPrice'], message: 'Giá bìa phải lớn hơn hoặc bằng giá bán',
}).refine((values: { status: string; categoryId: string }): boolean => values.status !== 'ACTIVE' || !!values.categoryId, {
  path: ['categoryId'], message: 'Sách đang bán phải thuộc một danh mục',
})

export type BookValues = z.infer<typeof bookSchema>
