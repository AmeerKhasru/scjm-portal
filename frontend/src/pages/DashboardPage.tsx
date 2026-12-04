import { useEffect, useState, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Clock,
  BookOpen,
  Bell,
  MessageCircleQuestion,
  Trophy,
  Wallet,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import type {
  AnonymousQuestion,
  FundBalance,
  LedgerTransaction,
} from '../types/portal';

type TabKey = 'prayer' | 'khutbah' | 'community' | 'qna' | 'campaign' | 'finance';

export function DashboardPage() {
  const { user, isStaff, isAdmin } = useAuth();
  const { t, pick } = useLanguage();

  const [activeTab, setActiveTab] = useState<TabKey>('prayer');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(
    null
  );

  // 1. Prayer Schedule State
  const [effectiveDate, setEffectiveDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [hijriBn, setHijriBn] = useState('');
  const [hijriEn, setHijriEn] = useState('');
  const [fajrAdhan, setFajrAdhan] = useState('05:00');
  const [fajrJamaat, setFajrJamaat] = useState('05:20');
  const [dhuhrAdhan, setDhuhrAdhan] = useState('12:15');
  const [dhuhrJamaat, setDhuhrJamaat] = useState('13:15');
  const [asrAdhan, setAsrAdhan] = useState('16:00');
  const [asrJamaat, setAsrJamaat] = useState('16:20');
  const [maghribAdhan, setMaghribAdhan] = useState('17:12');
  const [maghribJamaat, setMaghribJamaat] = useState('17:17');
  const [ishaAdhan, setIshaAdhan] = useState('18:30');
  const [ishaJamaat, setIshaJamaat] = useState('19:00');
  const [jummahAdhan, setJummahAdhan] = useState('12:15');
  const [jummahKhutbah, setJummahKhutbah] = useState('12:45');
  const [jummahJamaat, setJummahJamaat] = useState('13:15');

  // 2. Khutbah State
  const [khutbahDate, setKhutbahDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [khatibBn, setKhatibBn] = useState('');
  const [khatibEn, setKhatibEn] = useState('');
  const [topicBn, setTopicBn] = useState('');
  const [topicEn, setTopicEn] = useState('');
  const [summaryBn, setSummaryBn] = useState('');
  const [summaryEn, setSummaryEn] = useState('');
  const [khutbahStatus, setKhutbahStatus] = useState<'UPCOMING' | 'COMPLETED'>('UPCOMING');

  // 3. Notice / Event State
  const [contentMode, setContentMode] = useState<'notice' | 'event'>('notice');
  const [titleBn, setTitleBn] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [bodyBn, setBodyBn] = useState('');
  const [bodyEn, setBodyEn] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);
  const [eventDatetime, setEventDatetime] = useState('');
  const [locationBn, setLocationBn] = useState('মসজিদ প্রাঙ্গণ');
  const [locationEn, setLocationEn] = useState('Mosque Main Hall');

  // 4. Q&A Moderation State
  const [questions, setQuestions] = useState<AnonymousQuestion[]>([]);
  const [answerDrafts, setAnswerDrafts] = useState<
    Record<string, { bn: string; en: string }>
  >({});

  // 5. Campaign Create State
  const [campTitleBn, setCampTitleBn] = useState('');
  const [campTitleEn, setCampTitleEn] = useState('');
  const [campPrayerType, setCampPrayerType] = useState('FAJR');
  const [campTargetDays, setCampTargetDays] = useState(40);
  const [campStartDate, setCampStartDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [campEndDate, setCampEndDate] = useState('');

  // 6. Finance State (Admin Only)
  const [funds, setFunds] = useState<FundBalance[]>([]);
  const [ledgerList, setLedgerList] = useState<LedgerTransaction[]>([]);
  const [selectedFundId, setSelectedFundId] = useState('');
  const [entryType, setEntryType] = useState<'CREDIT' | 'DEBIT'>('CREDIT');
  const [amount, setAmount] = useState('');
  const [categoryBn, setCategoryBn] = useState('');
  const [categoryEn, setCategoryEn] = useState('');
  const [note, setNote] = useState('');
  const [txDate, setTxDate] = useState(new Date().toISOString().slice(0, 10));

  const notify = (type: 'ok' | 'err', msg: string) => {
    setFeedback({ type, msg });
  };

  const loadQnaList = useCallback(async () => {
    try {
      const res = await api.get('/qna');
      const list: AnonymousQuestion[] = Array.isArray(res.data?.data)
        ? res.data.data
        : res.data?.data?.questions || [];
      setQuestions(list);
    } catch {
      // ignore if unauthorized
    }
  }, []);

  const loadFinanceAdmin = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [sumRes, ledRes] = await Promise.allSettled([
        api.get('/finance/summary'),
        api.get('/finance/ledger?includePending=true'),
      ]);
      if (sumRes.status === 'fulfilled') {
        const sData = sumRes.value.data?.data;
        const fList: FundBalance[] = Array.isArray(sData) ? sData : sData?.funds || [];
        setFunds(fList);
        if (fList.length > 0 && !selectedFundId) {
          setSelectedFundId(fList[0].id);
        }
      }
      if (ledRes.status === 'fulfilled') {
        const lData = ledRes.value.data?.data;
        const tList: LedgerTransaction[] = Array.isArray(lData)
          ? lData
          : lData?.transactions || [];
        setLedgerList(tList);
      }
    } catch {
      // ignore
    }
  }, [isAdmin, selectedFundId]);

  useEffect(() => {
    if (!isStaff) return;
    if (activeTab === 'qna') loadQnaList();
    if (activeTab === 'finance' && isAdmin) loadFinanceAdmin();
  }, [isStaff, activeTab, isAdmin, loadQnaList, loadFinanceAdmin]);

  if (!isStaff) {
    return <Navigate to="/staff-login" replace />;
  }

  // Handlers
  const handleSavePrayer = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await api.post('/community/prayer-schedule', {
        effective_date: effectiveDate,
        hijri_date_bn: hijriBn,
        hijri_date_en: hijriEn,
        fajr_adhan: fajrAdhan,
        fajr_jamaat: fajrJamaat,
        dhuhr_adhan: dhuhrAdhan,
        dhuhr_jamaat: dhuhrJamaat,
        asr_adhan: asrAdhan,
        asr_jamaat: asrJamaat,
        maghrib_adhan: maghribAdhan,
        maghrib_jamaat: maghribJamaat,
        isha_adhan: ishaAdhan,
        isha_jamaat: ishaJamaat,
        jummah_adhan: jummahAdhan,
        jummah_khutbah: jummahKhutbah,
        jummah_jamaat: jummahJamaat,
      });
      notify('ok', t('নামাজের সময়সূচি সংরক্ষিত হয়েছে।', 'Prayer schedule saved.'));
    } catch {
      notify('err', t('সময়সূচি সংরক্ষণে সমস্যা হয়েছে।', 'Failed to save schedule.'));
    }
  };

  const handleSaveKhutbah = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await api.post('/khutbahs', {
        khutbah_date: khutbahDate,
        khatib_name_bn: khatibBn,
        khatib_name_en: khatibEn || khatibBn,
        topic_bn: topicBn,
        topic_en: topicEn || topicBn,
        summary_bn: summaryBn,
        summary_en: summaryEn || summaryBn,
        status: khutbahStatus,
      });
      notify('ok', t('জুমার খুতবা যুক্ত হয়েছে।', 'Jummah khutbah created.'));
      setTopicBn('');
      setTopicEn('');
      setSummaryBn('');
      setSummaryEn('');
    } catch {
      notify('err', t('খুতবা সংরক্ষণে সমস্যা হয়েছে।', 'Failed to save khutbah.'));
    }
  };

  const handleSaveCommunityItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      if (contentMode === 'notice') {
        await api.post('/community/notices', {
          title_bn: titleBn,
          title_en: titleEn || titleBn,
          body_bn: bodyBn,
          body_en: bodyEn || bodyBn,
          is_urgent: isUrgent,
        });
        notify('ok', t('নতুন নোটিস প্রকাশিত হয়েছে।', 'Notice published.'));
      } else {
        await api.post('/community/events', {
          title_bn: titleBn,
          title_en: titleEn || titleBn,
          description_bn: bodyBn,
          description_en: bodyEn || bodyBn,
          event_datetime: eventDatetime || new Date().toISOString(),
          location_bn: locationBn,
          location_en: locationEn,
          is_published: true,
        });
        notify('ok', t('নতুন ইভেন্ট যুক্ত হয়েছে।', 'Event created.'));
      }
      setTitleBn('');
      setTitleEn('');
      setBodyBn('');
      setBodyEn('');
    } catch {
      notify('err', t('সংরক্ষণ করতে সমস্যা হয়েছে।', 'Failed to save item.'));
    }
  };

  const handleAnswerAndPublish = async (qId: string, publishNow: boolean) => {
    setFeedback(null);
    const draft = answerDrafts[qId] || { bn: '', en: '' };
    try {
      await api.patch(`/qna/${qId}/answer`, {
        answer_text_bn: draft.bn,
        answer_text_en: draft.en || draft.bn,
        publish: publishNow,
      });
      notify(
        'ok',
        publishNow
          ? t('উত্তর সংরক্ষণ ও প্রকাশ করা হয়েছে।', 'Answer saved and published.')
          : t('উত্তর সংরক্ষিত হয়েছে।', 'Answer saved.')
      );
      await loadQnaList();
    } catch {
      notify('err', t('উত্তর আপডেটে সমস্যা হয়েছে।', 'Failed to update answer.'));
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await api.post('/campaigns', {
        title_bn: campTitleBn,
        title_en: campTitleEn || campTitleBn,
        prayer_type: campPrayerType,
        target_days: Number(campTargetDays),
        start_date: campStartDate,
        end_date: campEndDate || campStartDate,
        is_active: true,
      });
      notify('ok', t('নতুন নামাজ ক্যাম্পেইন চালু হয়েছে।', 'New namaz campaign created.'));
      setCampTitleBn('');
      setCampTitleEn('');
    } catch {
      notify('err', t('ক্যাম্পেইন তৈরিতে সমস্যা হয়েছে।', 'Failed to create campaign.'));
    }
  };

  const handleCreateLedgerEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setFeedback(null);
    try {
      await api.post('/finance/ledger', {
        fund_id: selectedFundId,
        entry_type: entryType,
        amount: Number(amount),
        category_bn: categoryBn,
        category_en: categoryEn || categoryBn,
        note,
        transaction_date: txDate,
      });
      notify('ok', t('লেজার এন্ট্রি যুক্ত হয়েছে।', 'Ledger entry added.'));
      setAmount('');
      setCategoryBn('');
      setCategoryEn('');
      setNote('');
      await loadFinanceAdmin();
    } catch {
      notify('err', t('লেজার এন্ট্রি যুক্ত করা যায়নি।', 'Failed to add ledger entry.'));
    }
  };

  const handleApproveLedger = async (txId: string) => {
    if (!isAdmin) return;
    setFeedback(null);
    try {
      await api.patch(`/finance/ledger/${txId}/approve`);
      notify('ok', t('লেনদেন অনুমোদিত হয়েছে।', 'Transaction approved.'));
      await loadFinanceAdmin();
    } catch {
      notify('err', t('অনুমোদনে সমস্যা হয়েছে।', 'Failed to approve transaction.'));
    }
  };

  const tabs: { key: TabKey; label: string; icon: typeof Clock; adminOnly?: boolean }[] = [
    { key: 'prayer', label: t('নামাজের সময়', 'Prayer Times'), icon: Clock },
    { key: 'khutbah', label: t('খুতবা', 'Khutbahs'), icon: BookOpen },
    { key: 'community', label: t('নোটিস ও ইভেন্ট', 'Notices & Events'), icon: Bell },
    { key: 'qna', label: t('প্রশ্নোত্তর (Q&A)', 'Q&A Review'), icon: MessageCircleQuestion },
    { key: 'campaign', label: t('ক্যাম্পেইন', 'Campaigns'), icon: Trophy },
    { key: 'finance', label: t('তহবিল ও লেজার', 'Finance'), icon: Wallet, adminOnly: true },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      {/* Top Staff Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-800 bg-slate-900/70 p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white sm:text-2xl">
              {t('দায়িত্বশীল কন্ট্রোল প্যানেল', 'Staff Management Dashboard')}
            </h1>
            <p className="text-xs text-slate-400">
              {user?.full_name} •{' '}
              <span className="font-semibold text-emerald-400">{user?.role}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs
          .filter((tab) => !tab.adminOnly || isAdmin)
          .map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setActiveTab(tab.key);
                  setFeedback(null);
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'bg-emerald-600 text-white'
                    : 'border border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
      </div>

      {feedback && (
        <div
          className={`rounded-xl border p-3.5 text-sm ${
            feedback.type === 'ok'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
              : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
          }`}
        >
          {feedback.msg}
        </div>
      )}

      {/* TAB 1: PRAYER SCHEDULE */}
      {activeTab === 'prayer' && (
        <form
          onSubmit={handleSavePrayer}
          className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
        >
          <h2 className="text-lg font-bold text-white">
            {t('নামাজ ও জুমার সময়সূচি আপডেট', 'Update Daily & Jummah Prayer Schedule')}
          </h2>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('কার্যকর তারিখ', 'Effective Date')}
              </label>
              <input
                type="date"
                required
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('হিজরি তারিখ (বাংলা)', 'Hijri Date (BN)')}
              </label>
              <input
                type="text"
                value={hijriBn}
                onChange={(e) => setHijriBn(e.target.value)}
                placeholder="১৫ জমাদিউল আউয়াল ১৪৪৮ হিজরি"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('হিজরি তারিখ (ইংরেজি)', 'Hijri Date (EN)')}
              </label>
              <input
                type="text"
                value={hijriEn}
                onChange={(e) => setHijriEn(e.target.value)}
                placeholder="15 Jumada al-Awwal 1448 AH"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: 'Fajr', a: fajrAdhan, setA: setFajrAdhan, j: fajrJamaat, setJ: setFajrJamaat },
              { label: 'Dhuhr', a: dhuhrAdhan, setA: setDhuhrAdhan, j: dhuhrJamaat, setJ: setDhuhrJamaat },
              { label: 'Asr', a: asrAdhan, setA: setAsrAdhan, j: asrJamaat, setJ: setAsrJamaat },
              { label: 'Maghrib', a: maghribAdhan, setA: setMaghribAdhan, j: maghribJamaat, setJ: setMaghribJamaat },
              { label: 'Isha', a: ishaAdhan, setA: setIshaAdhan, j: ishaJamaat, setJ: setIshaJamaat },
            ].map((p) => (
              <div
                key={p.label}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5"
              >
                <p className="mb-2 text-xs font-bold text-emerald-400">{p.label}</p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[11px] text-slate-400">Adhan</span>
                    <input
                      type="time"
                      value={p.a}
                      onChange={(e) => p.setA(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400">Jamaat</span>
                    <input
                      type="time"
                      value={p.j}
                      onChange={(e) => p.setJ(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            ))}

            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5">
              <p className="mb-2 text-xs font-bold text-emerald-300">Jummah</p>
              <div className="grid grid-cols-3 gap-1.5">
                <div>
                  <span className="text-[10px] text-slate-400">Adhan</span>
                  <input
                    type="time"
                    value={jummahAdhan}
                    onChange={(e) => setJummahAdhan(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-xs text-white"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400">Khutbah</span>
                  <input
                    type="time"
                    value={jummahKhutbah}
                    onChange={(e) => setJummahKhutbah(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-xs text-white"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400">Jamaat</span>
                  <input
                    type="time"
                    value={jummahJamaat}
                    onChange={(e) => setJummahJamaat(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-xs text-white"
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
          >
            {t('সময়সূচি সংরক্ষণ করুন', 'Save Prayer Schedule')}
          </button>
        </form>
      )}

      {/* TAB 2: KHUTBAH */}
      {activeTab === 'khutbah' && (
        <form
          onSubmit={handleSaveKhutbah}
          className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
        >
          <h2 className="text-lg font-bold text-white">
            {t('নতুন জুমার খুতবা যুক্ত করুন', 'Add Jummah Khutbah')}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('খুতবার তারিখ', 'Khutbah Date')}
              </label>
              <input
                type="date"
                required
                value={khutbahDate}
                onChange={(e) => setKhutbahDate(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('অবস্থা', 'Status')}
              </label>
              <select
                value={khutbahStatus}
                onChange={(e) =>
                  setKhutbahStatus(e.target.value as 'UPCOMING' | 'COMPLETED')
                }
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value="UPCOMING">{t('আসন্ন', 'UPCOMING')}</option>
                <option value="COMPLETED">{t('সম্পন্ন', 'COMPLETED')}</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('খতিবের নাম (বাংলা)', 'Khatib Name (BN)')}
              </label>
              <input
                type="text"
                required
                value={khatibBn}
                onChange={(e) => setKhatibBn(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('খতিবের নাম (ইংরেজি)', 'Khatib Name (EN)')}
              </label>
              <input
                type="text"
                value={khatibEn}
                onChange={(e) => setKhatibEn(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('খুতবার বিষয় (বাংলা)', 'Topic (BN)')}
              </label>
              <input
                type="text"
                required
                value={topicBn}
                onChange={(e) => setTopicBn(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('খুতবার বিষয় (ইংরেজি)', 'Topic (EN)')}
              </label>
              <input
                type="text"
                value={topicEn}
                onChange={(e) => setTopicEn(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('সারসংক্ষেপ (বাংলা)', 'Summary (BN)')}
              </label>
              <textarea
                rows={3}
                value={summaryBn}
                onChange={(e) => setSummaryBn(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('সারসংক্ষেপ (ইংরেজি)', 'Summary (EN)')}
              </label>
              <textarea
                rows={3}
                value={summaryEn}
                onChange={(e) => setSummaryEn(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
          >
            {t('খুতবা সংরক্ষণ করুন', 'Save Khutbah')}
          </button>
        </form>
      )}

      {/* TAB 3: NOTICES & EVENTS */}
      {activeTab === 'community' && (
        <form
          onSubmit={handleSaveCommunityItem}
          className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">
              {t('নোটিস বা ইভেন্ট প্রকাশ করুন', 'Publish Notice or Event')}
            </h2>
            <select
              value={contentMode}
              onChange={(e) =>
                setContentMode(e.target.value as 'notice' | 'event')
              }
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-emerald-400"
            >
              <option value="notice">{t('নোটিস', 'Notice')}</option>
              <option value="event">{t('ইভেন্ট', 'Event')}</option>
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('শিরোনাম (বাংলা)', 'Title (BN)')}
              </label>
              <input
                type="text"
                required
                value={titleBn}
                onChange={(e) => setTitleBn(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('শিরোনাম (ইংরেজি)', 'Title (EN)')}
              </label>
              <input
                type="text"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('বিস্তারিত (বাংলা)', 'Details (BN)')}
              </label>
              <textarea
                rows={3}
                required
                value={bodyBn}
                onChange={(e) => setBodyBn(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('বিস্তারিত (ইংরেজি)', 'Details (EN)')}
              </label>
              <textarea
                rows={3}
                value={bodyEn}
                onChange={(e) => setBodyEn(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white"
              />
            </div>
          </div>

          {contentMode === 'notice' ? (
            <label className="inline-flex items-center gap-2 text-xs text-amber-300">
              <input
                type="checkbox"
                checked={isUrgent}
                onChange={(e) => setIsUrgent(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950"
              />
              <span>{t('জরুরি ঘোষণা হিসেবে চিহ্নিত করুন', 'Mark as Urgent Notice')}</span>
            </label>
          ) : (
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  {t('সময় ও তারিখ', 'Date & Time')}
                </label>
                <input
                  type="datetime-local"
                  value={eventDatetime}
                  onChange={(e) => setEventDatetime(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  {t('স্থান (বাংলা)', 'Location (BN)')}
                </label>
                <input
                  type="text"
                  value={locationBn}
                  onChange={(e) => setLocationBn(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  {t('স্থান (ইংরেজি)', 'Location (EN)')}
                </label>
                <input
                  type="text"
                  value={locationEn}
                  onChange={(e) => setLocationEn(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
          )}

          <div>
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              {t('প্রকাশ করুন', 'Publish')}
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: Q&A MODERATION */}
      {activeTab === 'qna' && (
        <div className="space-y-4">
          {questions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
              {t('পর্যালোচনার জন্য কোনো প্রশ্ন নেই।', 'No questions available for review.')}
            </div>
          ) : (
            questions.map((q) => {
              const draft = answerDrafts[q.id] || {
                bn: q.answer_text_bn || '',
                en: q.answer_text_en || '',
              };
              return (
                <div
                  key={q.id}
                  className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-emerald-400">
                      {q.tracking_code}
                    </span>
                    <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs text-slate-300">
                      {q.status}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-white">{q.question_text}</p>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <textarea
                      rows={2}
                      value={draft.bn}
                      onChange={(e) =>
                        setAnswerDrafts((prev) => ({
                          ...prev,
                          [q.id]: { ...draft, bn: e.target.value },
                        }))
                      }
                      placeholder={t('উত্তর (বাংলা)', 'Answer (BN)')}
                      className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-xs text-white"
                    />
                    <textarea
                      rows={2}
                      value={draft.en}
                      onChange={(e) =>
                        setAnswerDrafts((prev) => ({
                          ...prev,
                          [q.id]: { ...draft, en: e.target.value },
                        }))
                      }
                      placeholder={t('উত্তর (ইংরেজি)', 'Answer (EN)')}
                      className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-xs text-white"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleAnswerAndPublish(q.id, false)}
                      className="rounded-xl bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                    >
                      {t('ড্রাফট সংরক্ষণ', 'Save Answer')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAnswerAndPublish(q.id, true)}
                      className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                    >
                      {t('সংরক্ষণ ও প্রকাশ করুন', 'Save & Publish')}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 5: CREATE CAMPAIGN */}
      {activeTab === 'campaign' && (
        <form
          onSubmit={handleCreateCampaign}
          className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
        >
          <h2 className="text-lg font-bold text-white">
            {t('নতুন নামাজ ক্যাম্পেইন তৈরি করুন', 'Create Namaz Campaign')}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('ক্যাম্পেইনের নাম (বাংলা)', 'Campaign Title (BN)')}
              </label>
              <input
                type="text"
                required
                value={campTitleBn}
                onChange={(e) => setCampTitleBn(e.target.value)}
                placeholder="৪০ দিন ফজর জামাত চ্যালেঞ্জ"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('ক্যাম্পেইনের নাম (ইংরেজি)', 'Campaign Title (EN)')}
              </label>
              <input
                type="text"
                value={campTitleEn}
                onChange={(e) => setCampTitleEn(e.target.value)}
                placeholder="40 Days Fajr Jamaat Challenge"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('ওয়াক্ত / ধরন', 'Prayer Type')}
              </label>
              <select
                value={campPrayerType}
                onChange={(e) => setCampPrayerType(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value="FAJR">FAJR</option>
                <option value="ALL_FIVE">ALL_FIVE</option>
                <option value="JUMMAH">JUMMAH</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('টার্গেট দিন', 'Target Days')}
              </label>
              <input
                type="number"
                min={1}
                required
                value={campTargetDays}
                onChange={(e) => setCampTargetDays(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('শুরুর তারিখ', 'Start Date')}
              </label>
              <input
                type="date"
                required
                value={campStartDate}
                onChange={(e) => setCampStartDate(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('শেষের তারিখ', 'End Date')}
              </label>
              <input
                type="date"
                value={campEndDate}
                onChange={(e) => setCampEndDate(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
          >
            {t('ক্যাম্পেইন চালু করুন', 'Create Campaign')}
          </button>
        </form>
      )}

      {/* TAB 6: FINANCE (ADMIN ONLY) */}
      {activeTab === 'finance' && isAdmin && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateLedgerEntry}
            className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
          >
            <h2 className="text-lg font-bold text-white">
              {t('নতুন আয়/ব্যয় এন্ট্রি যুক্ত করুন', 'Record Fund Ledger Entry')}
            </h2>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  {t('তহবিল নির্বাচন', 'Select Fund')}
                </label>
                <select
                  value={selectedFundId}
                  onChange={(e) => setSelectedFundId(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
                >
                  {funds.map((f) => (
                    <option key={f.id} value={f.id}>
                      {pick(f, 'name')} ({f.code})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  {t('লেনদেনের ধরন', 'Entry Type')}
                </label>
                <select
                  value={entryType}
                  onChange={(e) =>
                    setEntryType(e.target.value as 'CREDIT' | 'DEBIT')
                  }
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
                >
                  <option value="CREDIT">{t('জমা (CREDIT)', 'CREDIT (Income)')}</option>
                  <option value="DEBIT">{t('খরচ (DEBIT)', 'DEBIT (Expense)')}</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  {t('পরিমাণ (টাকা)', 'Amount (BDT)')}
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  {t('খাত (বাংলা)', 'Category (BN)')}
                </label>
                <input
                  type="text"
                  required
                  value={categoryBn}
                  onChange={(e) => setCategoryBn(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  {t('খাত (ইংরেজি)', 'Category (EN)')}
                </label>
                <input
                  type="text"
                  value={categoryEn}
                  onChange={(e) => setCategoryEn(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  {t('তারিখ', 'Transaction Date')}
                </label>
                <input
                  type="date"
                  required
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {t('মন্তব্য / ভাউচার নোট', 'Note / Reference')}
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              {t('এন্ট্রি সংরক্ষণ করুন', 'Save Ledger Entry')}
            </button>
          </form>

          {/* Pending Approvals */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <h3 className="mb-4 text-base font-bold text-white">
              {t('সব লেজার এন্ট্রি ও অনুমোদন', 'All Ledger Entries & Approvals')}
            </h3>
            <div className="space-y-2.5">
              {ledgerList.map((tx) => (
                <div
                  key={tx.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-100">
                      {pick(tx, 'category')} — {tx.entry_type} ({tx.amount})
                    </p>
                    <p className="text-slate-400">
                      {tx.transaction_date} • {tx.status}
                    </p>
                  </div>
                  {tx.status === 'PENDING' && (
                    <button
                      type="button"
                      onClick={() => handleApproveLedger(tx.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-500"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{t('অনুমোদন দিন', 'Approve')}</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}