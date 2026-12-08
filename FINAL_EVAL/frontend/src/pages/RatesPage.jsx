import homeCss from '../styles/home.css?inline';
import ratesCss from '../styles/rates.css?inline';
import usePageStyles from '../hooks/usePageStyles';
import useRatesEngine from '../hooks/useRatesEngine';
import GlassFilterDefs from '../components/layout/GlassFilterDefs';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import BackToTop from '../components/layout/BackToTop';
import RatesHeader from '../components/rates/RatesHeader';
import MetricDeck from '../components/rates/MetricDeck';
import ChartStudio from '../components/rates/ChartStudio';
import CorridorMatrix from '../components/rates/CorridorMatrix';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/rates', label: 'Live Rates', active: true },
  { to: '/#featuresSection', label: 'Features' },
  { to: '/#currenciesSection', label: 'Currencies' }
];

export default function RatesPage() {
  usePageStyles([homeCss, ratesCss], { bodyClass: 'rates-page-body', title: 'Live Market Intelligence & Rates · BypassFX' });
  const engine = useRatesEngine();

  // Corridor row click: switch pair and scroll the chart studio into view
  const selectCorridor = (base, target) => {
    engine.applyPairAndTimeframe(base, target);
    const studio = document.getElementById('chartStudio');
    if (studio) window.scrollTo({ top: studio.offsetTop - 90, behavior: 'smooth' });
  };

  return (
    <>
      <GlassFilterDefs />
      <Navbar links={NAV_LINKS} />
      <main className="rates-main-shell">
        <div className="container">
          <RatesHeader engine={engine} />
          <MetricDeck state={engine.state} />
          <ChartStudio engine={engine} />
          <CorridorMatrix
            rows={engine.corridorRows}
            activeFilter={engine.activeFilter}
            onFilter={engine.changeFilter}
            onSelect={selectCorridor}
          />
        </div>
      </main>
      <Footer
        productLinks={[
          { to: '/#featuresSection', label: 'Fee Optimization' },
          { to: '/rates', label: 'Live Rates & Analytics' },
          { to: '/#howItWorksSection', label: 'Pathfinding Graph' },
          { to: '/#featuresSection', label: 'Fee Optimization' },
          { to: '/#currenciesSection', label: 'Supported Currencies' }
        ]}
        accountLinks={[
          { to: '/login', label: 'Log In' },
          { to: '/signup', label: 'Create Account' },
          { to: '/profile', label: 'Profile' }
        ]}
      />
      <BackToTop />
    </>
  );
}
