import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { Controller, useForm } from 'react-hook-form'
import type { ControllerFieldState, ControllerRenderProps } from 'react-hook-form'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Fields'
import { Notice } from '../../../../components/ui/Feedback'
import { profileSchema } from '../schemas/profileSchema'
import type { ProfileValues } from '../schemas/profileSchema'
import { profileError, updateProfile } from '../services/profileService'
import type { Profile } from '../services/profileService'

interface FieldProps {
  field: ControllerRenderProps<ProfileValues>
  fieldState: ControllerFieldState
}

function formValues(profile: Profile): ProfileValues {
  return {
    fullName: profile.fullName ?? '',
    email: profile.email,
    phone: profile.phone ?? '',
    address: profile.address ?? '',
  }
}

export function ProfileForm({ profile }: { profile: Profile }): ReactNode {
  const [saved, setSaved] = useState(false)
  const { control, register, reset, handleSubmit, setError, formState: { errors, isDirty, isSubmitting } } =
    useForm<ProfileValues>({
      resolver: zodResolver(profileSchema),
      defaultValues: formValues(profile),
    })

  async function save(values: ProfileValues): Promise<void> {
    try {
      const updated = await updateProfile(values)
      reset(formValues(updated))
      setSaved(true)
    } catch (error: unknown) {
      setError('root', { message: profileError(error) })
    }
  }

  return (
    <form className="profile-form" onSubmit={handleSubmit(save)} onChange={(): void => setSaved(false)} noValidate>
      <h2>Thông tin tài khoản</h2>
      <div className="profile-contact">
        <Controller control={control} name="fullName" render={({ field, fieldState }: FieldProps): ReactElement => (
          <Input id="profile-name" label="Họ và tên" required disabled={isSubmitting}
            value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
        )} />
        <Controller control={control} name="phone" render={({ field, fieldState }: FieldProps): ReactElement => (
          <Input id="profile-phone" label="Số điện thoại" type="tel" disabled={isSubmitting}
            value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
        )} />
      </div>
      <Controller control={control} name="email" render={({ field, fieldState }: FieldProps): ReactElement => (
        <Input id="profile-email" label="Email" type="email" required disabled={isSubmitting}
          value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
      )} />
      <h2 className="profile-address-heading">Địa chỉ nhận hàng</h2>
      <div className="field">
        <textarea id="profile-address" rows={2} maxLength={500} className="field-control" placeholder=" "
          disabled={isSubmitting} aria-invalid={errors.address ? true : undefined}
          aria-describedby={errors.address ? 'profile-address-error' : undefined} {...register('address')} />
        <label className="field-label" htmlFor="profile-address">Địa chỉ</label>
        {errors.address && <p id="profile-address-error" className="field-error" role="alert">{errors.address.message}</p>}
      </div>
      {errors.root && <Notice tone="error">{errors.root.message}</Notice>}
      {saved && !isDirty && <Notice tone="success">Đã lưu thay đổi.</Notice>}
      <div className="actions">
        <Button variant="outline" disabled={isSubmitting || !isDirty} onClick={(): void => reset()}>Hủy</Button>
        <Button type="submit" loading={isSubmitting} disabled={!isDirty}>Lưu thay đổi</Button>
      </div>
    </form>
  )
}
