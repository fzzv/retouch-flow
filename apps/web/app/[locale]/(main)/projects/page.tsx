import { setRequestLocale } from 'next-intl/server';
import ProjectsPageContent from './_components/ProjectsPageContent';

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <ProjectsPageContent />;
}
