import { setRequestLocale } from 'next-intl/server';

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-primary">Projects</h1>
        <p className="mt-2 text-base-content/70">Coming Soon</p>
      </div>
    </div>
  );
}
