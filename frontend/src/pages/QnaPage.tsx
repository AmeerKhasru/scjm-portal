import { useEffect, useState } from 'react';
import {
  MessageCircleQuestion,
  Send,
  Search,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';
import type { AnonymousQuestion } from '../types/portal';

export function QnaPage() {
  const { t, pick } = useLanguage();

  // Ask form state
  const [categoryBn, setCategoryBn] = useState('ফিকহ ও মাসআলা');
  const [categoryEn, setCategoryEn] = useState('Fiqh & Rulings');
  const [questionText, setQuestionText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdCode, setCreatedCode] = useState('');
  const [askError, setAskError] = useState('');

  // Track by code state
  const [trackCode, setTrackCode] = useState('');
  const [trackedQuestion, setTrackedQuestion] = useState<AnonymousQuestion | null>(null);
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState('');

  // Published Q&A feed
  const [publishedList, setPublishedList] = useState<AnonymousQuestion[]>([]);
  const [feedLoading, setFeedLoading] = useState(true);

  useEffect(() => {
    const fetchPublished = async () => {
      setFeedLoading(true);
      try {
        const res = await api.get('/qna/public');
        const list: AnonymousQuestion[] = Array.isArray(res.data?.data)
          ? res.data.data
          : res.data?.data?.questions || [];
        setPublishedList(list);
      } finally {
        setFeedLoading(false);
      }
    };

    fetchPublished();
  }, []);

  const handleCategoryChange = (value: string) => {
    const map: Record<string, { bn: string; en: string }> = {
      FIQH: { bn: 'ফিকহ ও মাসআলা', en: 'Fiqh & Rulings' },
      FAMILY: { bn: 'পারিবারিক ও সমাজ', en: 'Family & Society' },
      WORSHIP: { bn: 'ইবাদত ও নামাজ', en: 'Worship & Salah' },
      GENERAL: { bn: 'সাধারণ দ্বীনি জিজ্ঞাসা', en: 'General Islamic' },
    };
    const chosen = map[value] || map.FIQH;
    setCategoryBn(chosen.bn);
    setCategoryEn(chosen.en);
  };

  const handleAskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;

    setSubmitting(true);
    setAskError('');
    setCreatedCode('');

    try {
      const res = await api.post('/qna/ask', {
        category_bn: categoryBn,
        category_en: categoryEn,
        question_text: questionText.trim(),
      });

      const code =
        res.data?.data?.tracking_code ||
        res.data?.data?.question?.tracking_code ||
        '';
      setCreatedCode(code);
      if (code) {
        setTrackCode(code);
      }
      setQuestionText('');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ||
        t(
          'প্রশ্ন জমা দেওয়া যায়নি। আবার চেষ্টা করুন।',
          'Failed to submit your question. Please try again.'
        );
      setAskError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackCode.trim()) return;

    setTrackLoading(true);
    setTrackError('');
    setTrackedQuestion(null);

    try {
      const cleanCode = encodeURIComponent(trackCode.trim().toUpperCase());
      const res = await api.get(`/qna/track/${cleanCode}`);
      const qData = res.data?.data?.question || res.data?.data || null;
      if (!qData) {
        setTrackError(
          t(
            'এই ট্র্যাকিং কোডের কোনো প্রশ্ন পাওয়া যায়নি।',
            'No question found with this tracking code.'
          )
        );
      } else {
        setTrackedQuestion(qData);
      }
    } catch {
      setTrackError(
        t(
          'ট্র্যাকিং কোডটি সঠিক নয় বা প্রশ্নটি খুঁজে পাওয়া যায়নি।',
          'Invalid tracking code or question not found.'
        )
      );
    } finally {
      setTrackLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/30 p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
            <MessageCircleQuestion className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              {t('নাম প্রকাশে অনিচ্ছুক প্রশ্নোত্তর', 'Anonymous Islamic Q&A')}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              {t(
                'পরিচয় গোপন রেখে দ্বীনি প্রশ্ন করুন, ট্র্যাকিং কোড দিয়ে উত্তর দেখুন এবং প্রকাশিত মাসআলাগুলো পড়ুন।',
                'Ask questions anonymously without login, check responses using your tracking code, and read published answers.'
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Top Grid: Ask Question + Track by Code */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Ask Form (7 cols) */}
        <form
          onSubmit={handleAskSubmit}
          className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-7"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">
              {t('নতুন প্রশ্ন জমা দিন', 'Submit an Anonymous Question')}
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t('১০০% গোপনীয়', '100% Anonymous')}
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                {t('বিষয় / বিভাগ', 'Topic Category')}
              </label>
              <select
                defaultValue="FIQH"
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 outline-none focus:border-emerald-500"
              >
                <option value="FIQH">{t('ফিকহ ও মাসআলা', 'Fiqh & Rulings')}</option>
                <option value="WORSHIP">{t('ইবাদত ও নামাজ', 'Worship & Salah')}</option>
                <option value="FAMILY">{t('পারিবারিক ও সমাজ', 'Family & Society')}</option>
                <option value="GENERAL">{t('সাধারণ দ্বীনি জিজ্ঞাসা', 'General Islamic')}</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                {t('আপনার প্রশ্ন লিখুন', 'Write Your Question')}
              </label>
              <textarea
                rows={4}
                required
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder={t(
                  'আপনার মাসআলা বা প্রশ্নটি স্পষ্টভাবে লিখুন...',
                  'Write your question clearly...'
                )}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-sm text-slate-100 outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              <span>
                {submitting
                  ? t('জমা হচ্ছে...', 'Submitting...')
                  : t('প্রশ্ন পাঠান', 'Submit Question')}
              </span>
            </button>

            {createdCode && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs text-emerald-200">
                <p className="font-semibold">
                  {t(
                    'আপনার প্রশ্নটি জমা হয়েছে! উত্তর দেখতে এই ট্র্যাকিং কোডটি সংরক্ষণ করুন:',
                    'Question submitted! Save this tracking code to check the answer:'
                  )}
                </p>
                <p className="mt-1.5 font-mono text-base font-bold text-emerald-300">
                  {createdCode}
                </p>
              </div>
            )}

            {askError && (
              <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                {askError}
              </p>
            )}
          </div>
        </form>

        {/* Track Question by Code (5 cols) */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-5">
          <h2 className="mb-4 text-lg font-bold text-white">
            {t('ট্র্যাকিং কোড দিয়ে উত্তর খুঁজুন', 'Track Question by Code')}
          </h2>

          <form onSubmit={handleTrackQuestion} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value)}
                placeholder={t('ট্র্যাকিং কোড লিখুন', 'Enter tracking code')}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 pl-9 pr-3 font-mono text-sm uppercase text-slate-100 outline-none focus:border-emerald-500"
              />
            </div>
            <button
              type="submit"
              disabled={trackLoading}
              className="rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-emerald-400 transition hover:bg-slate-700"
            >
              {trackLoading ? '...' : t('খুঁজুন', 'Track')}
            </button>
          </form>

          {trackError && (
            <p className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
              {trackError}
            </p>
          )}

          {trackedQuestion && (
            <div className="mt-4 space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-emerald-400">
                  {trackedQuestion.tracking_code}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-200">
                  {trackedQuestion.status === 'PENDING' ? (
                    <Clock className="h-3 w-3 text-amber-400" />
                  ) : (
                    <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                  )}
                  {trackedQuestion.status}
                </span>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase text-slate-400">
                  {t('প্রশ্ন', 'Question')}
                </p>
                <p className="mt-1 text-sm text-slate-100">
                  {trackedQuestion.question_text}
                </p>
              </div>

              <div className="border-t border-slate-800 pt-3">
                <p className="text-[11px] font-semibold uppercase text-emerald-400">
                  {t('উত্তর', 'Answer')}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-300">
                  {pick(trackedQuestion, 'answer_text') ||
                    t(
                      'উত্তরটি এখনো পর্যালোচনা বা লেখার অপেক্ষায় আছে।',
                      'Answer is pending review or response from the Imam/moderator.'
                    )}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Published Q&A Feed */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-white">
          {t('প্রকাশিত প্রশ্নোত্তরসমূহ', 'Published Q&A')}
        </h2>

        {feedLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-32 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50" />
            ))}
          </div>
        ) : publishedList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-8 text-center text-sm text-slate-400">
            {t(
              'এখনো কোনো প্রশ্নোত্তর জনসম্মুখে প্রকাশিত হয়নি।',
              'No published Q&A items available yet.'
            )}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {publishedList.map((item) => (
              <article
                key={item.id}
                className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
              >
                {pick(item, 'category') && (
                  <span className="inline-block rounded-md bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                    {pick(item, 'category')}
                  </span>
                )}
                <h3 className="text-base font-bold leading-snug text-white">
                  {item.question_text}
                </h3>
                <p className="border-t border-slate-800/80 pt-2.5 text-sm leading-relaxed text-slate-300">
                  {pick(item, 'answer_text')}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}