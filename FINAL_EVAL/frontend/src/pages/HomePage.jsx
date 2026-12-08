import homeCss from '../styles/home.css?inline';
import usePageStyles from '../hooks/usePageStyles';
import useConverter from '../hooks/useConverter';
import GlassFilterDefs from '../components/layout/GlassFilterDefs';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import BackToTop from '../components/layout/BackToTop';
import HeroSection from '../components/home/HeroSection';
import LiveTicker from '../components/home/LiveTicker';
import PillarsSection from '../components/home/PillarsSection';
import SmartShowcase from '../components/home/SmartShowcase';
import ConverterSection from '../components/home/ConverterSection';
import HowItWorks from '../components/home/HowItWorks';
import StorySections from '../components/home/StorySections';
import FeaturesSection from '../components/home/FeaturesSection';
import CurrenciesGrid from '../components/home/CurrenciesGrid';
import RecentHistory from '../components/home/RecentHistory';
import AuthRequiredModal from '../components/home/AuthRequiredModal';

const NAV_LINKS = [
  { to: '/', label: 'Home', active: true },
  { to: '/rates', label: 'Live Rates', id: 'navLinkRates' },
  { href: '#featuresSection', label: 'Features', id: 'navLinkFeatures' },
  { href: '#currenciesSection', label: 'Currencies', id: 'navLinkCurrencies' }
];
const MOBILE_LINKS = NAV_LINKS.map(({ id, ...rest }) => rest);

export default function HomePage() {
  usePageStyles([homeCss], { title: 'BypassFX — Currency Arbitrage & Smart Multi-Hop Route Finder' });
  const conv = useConverter();

  return (
    <>
      <GlassFilterDefs />
      <Navbar links={NAV_LINKS} mobileLinks={MOBILE_LINKS} />
      <main>
        <HeroSection />
        <LiveTicker />
        <PillarsSection />
        <SmartShowcase />
        <ConverterSection conv={conv} />
        <HowItWorks />
        <StorySections />
        <FeaturesSection />
        <CurrenciesGrid onPick={conv.pickTargetCurrency} />
        <RecentHistory items={conv.history} onRerun={conv.rerun} onClear={conv.clearHistory} />
      </main>
      <AuthRequiredModal open={conv.authModalOpen} onClose={() => conv.setAuthModalOpen(false)} />
      <Footer
        productLinks={[
          { to: '/rates', label: 'Live Rates' },
          { href: '#featuresSection', label: 'Fee Optimization' },
          { href: '#currenciesSection', label: 'Supported Currencies' }
        ]}
        accountLinks={[
          { to: '/login', label: 'Log In' },
          { to: '/signup', label: 'Create Account' },
          { to: '/#converterSection', label: 'Converter' }
        ]}
      />
      <BackToTop />
    </>
  );
}
