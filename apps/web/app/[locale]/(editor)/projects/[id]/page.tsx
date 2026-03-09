import { setRequestLocale } from 'next-intl/server';
import ImageNodesPageContent from './_components/ImageNodesPageContent';

export default async function ImageNodesPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  return <ImageNodesPageContent projectId={id} />;
}
