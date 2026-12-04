import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { KhutbahsPage } from './pages/KhutbahsPage';
import { FinancePage } from './pages/FinancePage';
import { CampaignsPage } from './pages/CampaignsPage';
import { QnaPage } from './pages/QnaPage';


function PlaceholderPage({ titleBn, titleEn }: { titleBn: string; titleEn: string }) {
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center">
        <h2 className="text-2xl font-bold text-emerald-400">{t(titleBn, titleEn)}</h2>
        <p className="mt-2 text-sm text-slate-400">
          {t('এই সেকশনটির UI পরের ধাপে যুক্ত হচ্ছে।', 'UI for this section is coming in the next step.')}
        </p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-slate-950 text-slate-100">
            <Navbar />
            <main>
              <Routes>
                {/* <Route path="/" element={<PlaceholderPage titleBn="হোম ড্যাশবোর্ড" titleEn="Home Dashboard" />} /> */}
                <Route path="/" element={<HomePage />} />
                <Route path="/khutbahs" element={<KhutbahsPage />} />
                <Route path="/finance" element={<FinancePage />} />
                <Route path="/campaigns" element={<CampaignsPage />} />
                <Route path="/qna" element={<QnaPage />} />
                <Route path="/staff-login" element={<PlaceholderPage titleBn="দায়      িত্বশীল লগইন" titleEn="Staff Login" />} />
                <Route path="/dashboard" element={<PlaceholderPage titleBn="অ্যাডমিন ও মডারেটর প্যানেল" titleEn="Admin & Moderator Panel" />} />
                
              </Routes>
            </main>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}