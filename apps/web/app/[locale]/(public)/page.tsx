import { setRequestLocale } from 'next-intl/server';
import Navbar from './_components/Navbar';
import HeroSection from './_components/HeroSection';
import FeaturesSection from './_components/FeaturesSection';
import HowItWorksSection from './_components/HowItWorksSection';
import CTASection from './_components/CTASection';
import Footer from './_components/Footer';

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function LandingPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="min-h-screen bg-base-100 text-base-content">
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <CTASection />
      <Footer />
    </div>
  );
}
