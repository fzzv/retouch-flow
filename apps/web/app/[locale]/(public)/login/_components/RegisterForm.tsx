'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations, useLocale } from 'next-intl';
import { Eye, EyeOff } from 'lucide-react';
import { TextField, Button } from '@retouch-flow/ui';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';
import { registerSchema, type RegisterFormValues } from '@/lib/validations/auth';
import { ApiError } from '@/lib/http-client';

interface RegisterFormProps {
  onSwitchToLogin: () => void;
}

export function RegisterForm({ onSwitchToLogin }: RegisterFormProps) {
  const t = useTranslations('Auth');
  const locale = useLocale();
  const router = useRouter();
  const registerAction = useAuthStore((s) => s.register);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setServerError('');
    try {
      const { confirmPassword: _, ...payload } = data;
      await registerAction(payload);
      router.push(`/${locale}/projects`);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          setServerError(t('emailExists'));
        } else {
          setServerError(t('registerFailed'));
        }
      } else {
        setServerError(t('unexpectedError'));
      }
    }
  };

  const getFieldError = (field: keyof RegisterFormValues) => {
    const error = errors[field];
    if (!error) return undefined;
    switch (field) {
      case 'email':
        return t('emailInvalid');
      case 'password':
        return t('passwordMinLength');
      case 'confirmPassword':
        if (error.message === 'passwords_not_match') return t('passwordsNotMatch');
        return t('confirmPasswordRequired');
      default:
        return error.message;
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {serverError && (
        <div className="alert alert-error text-sm">
          <span>{serverError}</span>
        </div>
      )}

      <TextField
        label={t('name')}
        type="text"
        placeholder={t('namePlaceholder')}
        autoComplete="name"
        {...register('name')}
      />

      <TextField
        label={t('email')}
        type="email"
        placeholder={t('emailPlaceholder')}
        error={getFieldError('email')}
        autoComplete="email"
        {...register('email')}
      />

      <TextField
        label={t('password')}
        type={showPassword ? 'text' : 'password'}
        placeholder={t('passwordPlaceholder')}
        error={getFieldError('password')}
        autoComplete="new-password"
        inputSlot={
          <button
            type="button"
            className="text-base-content/50 hover:text-base-content"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        }
        {...register('password')}
      />

      <TextField
        label={t('confirmPassword')}
        type={showConfirmPassword ? 'text' : 'password'}
        placeholder={t('confirmPasswordPlaceholder')}
        error={getFieldError('confirmPassword')}
        autoComplete="new-password"
        inputSlot={
          <button
            type="button"
            className="text-base-content/50 hover:text-base-content"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            tabIndex={-1}
          >
            {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        }
        {...register('confirmPassword')}
      />

      <Button type="submit" fullWidth isLoading={isSubmitting}>
        {t('registerButton')}
      </Button>

      <p className="text-center text-sm text-base-content/70">
        {t('hasAccount')}{' '}
        <button
          type="button"
          className="text-primary hover:underline"
          onClick={onSwitchToLogin}
        >
          {t('login')}
        </button>
      </p>
    </form>
  );
}
