import { z } from 'zod'

export const loginSchema = z.object({
  email:    z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const signupSchema = z
  .object({
    full_name:        z.string().min(2, 'Name must be at least 2 characters'),
    email:            z.string().email('Enter a valid email'),
    password:         z.string().min(8, 'Password must be at least 8 characters'),
    confirm_password: z.string(),
    role:             z.enum(['customer', 'seller']).default('customer'),
    terms:            z.boolean().refine((v) => v, 'You must accept the terms'),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: 'Passwords do not match',
    path:    ['confirm_password'],
  })

export const resetPasswordSchema = z.object({
  email: z.string().email('Enter a valid email'),
})

export const updatePasswordSchema = z
  .object({
    password:         z.string().min(8, 'Password must be at least 8 characters'),
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: 'Passwords do not match',
    path:    ['confirm_password'],
  })

export const updateProfileSchema = z.object({
  full_name:  z.string().min(2, 'Name is required'),
  phone:      z.string().optional(),
  date_of_birth: z.string().optional(),
  gender:     z.enum(['male', 'female', 'other', 'prefer_not_to_say']).optional(),
})

export type LoginFormData         = z.infer<typeof loginSchema>
export type SignupFormData         = z.infer<typeof signupSchema>
export type ResetPasswordFormData  = z.infer<typeof resetPasswordSchema>
export type UpdatePasswordFormData = z.infer<typeof updatePasswordSchema>
export type UpdateProfileFormData  = z.infer<typeof updateProfileSchema>
