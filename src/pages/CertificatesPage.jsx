import Certificates from "../components/Certificates";
import CurtainSection from "../components/CurtainSection";
import Footer from "../components/Footer";

export default function CertificatesPage({ onNavigateHome, onNavigate, onOpenAdmin, onOpenCalculator }) {
  return (
    <div className="flex-1 bg-slate-50 text-slate-900 font-sans selection:bg-blue-600 selection:text-white flex flex-col justify-between">
      <main className="relative pt-16 sm:pt-24">
        <CurtainSection zIndex={10} bgClass="bg-white">
          <Certificates isStandalonePage={true} onNavigate={onNavigate} onOpenCalculator={onOpenCalculator} />
        </CurtainSection>
      </main>

      <CurtainSection zIndex={20} bgClass="bg-[#0a1e3b]" sticky={false}>
        <Footer onOpenAdmin={onOpenAdmin} onNavigate={onNavigate || onNavigateHome} />
      </CurtainSection>
    </div>
  );
}
