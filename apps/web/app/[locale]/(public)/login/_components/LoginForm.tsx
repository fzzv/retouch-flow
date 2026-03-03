'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations, useLocale } from 'next-intl';
import { Eye, EyeOff } from 'lucide-react';
import { TextField, Button } from '@retouch-flow/ui';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';
import { loginSchema, type LoginFormValues } from '@/lib/validations/auth';
import { ApiError } from '@/lib/http-client';

interface LoginFormProps {
  onSwitchToRegister: () => void;
}

export function LoginForm({ onSwitchToRegister }: LoginFormProps) {
  const t = useTranslations('Auth');
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useAuthStore((s) => s.login);
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setServerError('');
    try {
      await login(data);
      const redirect = searchParams.get('redirect') || `/${locale}/projects`;
      router.push(redirect);
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.status === 401 ? t('loginFailed') : t('unexpectedError'));
      } else {
        setServerError(t('unexpectedError'));
      }
    }
  };

  const getFieldError = (field: keyof LoginFormValues) => {
    const error = errors[field];
    if (!error) return undefined;
    if (error.type === 'too_small') return t('passwordRequired');
    if (error.type === 'invalid_string') return t('emailInvalid');
    return error.message;
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {serverError && (
        <div className="alert alert-error text-sm">
          <span>{serverError}</span>
        </div>
      )}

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
        autoComplete="current-password"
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

      <Button type="submit" fullWidth isLoading={isSubmitting}>
        {t('loginButton')}
      </Button>

      <p className="text-center text-sm text-base-content/70">
        {t('noAccount')}{' '}
        <button
          type="button"
          className="text-primary hover:underline"
          onClick={onSwitchToRegister}
        >
          {t('register')}
        </button>
      </p>
    </form>
  );
}
