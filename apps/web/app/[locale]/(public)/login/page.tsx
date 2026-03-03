import { setRequestLocale } from 'next-intl/server';
import { AuthTabs } from './_components/AuthTabs';

export default async function LoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="flex min-h-screen items-center justify-center bg-base-200 px-4">
      <div className="card w-full max-w-md bg-base-100 shadow-xl">
        <div className="card-body">
          <h1 className="text-center text-2xl font-bold text-primary">
            RetouchFlow
          </h1>
          <AuthTabs />
        </div>
      </div>
    </div>
  );
}
