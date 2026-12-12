import { KazeAnimationProvider } from '@/components/animations/KazeAnimationProvider';
import { KazeUIProvider } from '@/components/KazeUIProvider';
import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import NeonTicker from '@/components/NeonTicker';
import ScheduleSection from '@/components/ScheduleSection';
import ClipsSection from '@/components/ClipsSection';
import ResultsSection from '@/components/ResultsSection';
import SetupSection from '@/components/SetupSection';
import MerchSection from '@/components/MerchSection';
import PartnersSection from '@/components/PartnersSection';
import Footer from '@/components/Footer';

export default function HomePage() {
  return (
    <KazeAnimationProvider>
      <KazeUIProvider>
        <Header />

        <main className="min-h-screen overflow-x-clip">
          <HeroSection />
          <NeonTicker />
          <ScheduleSection />
          <ClipsSection />
          <ResultsSection />
          <SetupSection />
          <MerchSection />
          <PartnersSection />
        </main>

        <Footer />
      </KazeUIProvider>
    </KazeAnimationProvider>
  );
}
