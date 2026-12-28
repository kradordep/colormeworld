import { useState } from 'react';
import { ColorSwatches } from './components/ColorSwatches';
import { EstimateAndCard } from './components/EstimateAndCard';
import { FAQSection } from './components/FAQSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { MeetAntonio } from './components/MeetAntonio';
import { MobileActionBar } from './components/MobileActionBar';
import { ProcessSteps } from './components/ProcessSteps';
import { RecentProjects } from './components/RecentProjects';
import { ServicesGrid } from './components/ServicesGrid';

export function App() {
  const [selectedColorNote, setSelectedColorNote] = useState('');

  return (
    <div className="flex flex-col min-h-full bg-surface text-text-charcoal">
      <Header />
      <main className="flex-1 flex flex-col w-full pt-16">
        <Hero />
        <MeetAntonio />
        <ServicesGrid />
        <RecentProjects />
        <ProcessSteps />
        <ColorSwatches onSelectForQuote={setSelectedColorNote} />
        <FAQSection />
        <EstimateAndCard selectedColorNote={selectedColorNote} />
      </main>
      <Footer />
      <MobileActionBar />
    </div>
  );
}
