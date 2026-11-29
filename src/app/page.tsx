import { ExpertiseSection } from "@/components/ExpertiseSection";
import { HeroSection } from "@/components/HeroSection";
import { Navbar } from "@/components/Navbar";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <ExpertiseSection />
      </main>
    </div>
  );
}
