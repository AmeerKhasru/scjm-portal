import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { KhutbahsPage } from './pages/KhutbahsPage';
import { CampaignsPage } from './pages/CampaignsPage';
import { QnaPage } from './pages/QnaPage';
import { FinancePage } from './pages/FinancePage';
import { StaffLoginPage } from './pages/StaffLoginPage';
import { DashboardPage } from './pages/DashboardPage';

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-slate-950 text-slate-100">
            <Navbar />
            <main>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/khutbahs" element={<KhutbahsPage />} />
                <Route path="/campaigns" element={<CampaignsPage />} />
                <Route path="/qna" element={<QnaPage />} />
                <Route path="/finance" element={<FinancePage />} />
                <Route path="/staff-login" element={<StaffLoginPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
              </Routes>
            </main>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}