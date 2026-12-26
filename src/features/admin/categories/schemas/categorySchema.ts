import { z } from 'zod'

export const categorySchema = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập tên danh mục').max(120, 'Tên danh mục tối đa 120 ký tự'),
  description: z.string().trim(),
  active: z.boolean(),
})

export type CategoryValues = z.infer<typeof categorySchema>
