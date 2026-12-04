import { useEffect, useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  Calendar,
  UserCheck,
  CheckCircle2,
  Clock,
  ListChecks,
} from 'lucide-react';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';
import type { JummahKhutbah } from '../types/portal';

export function KhutbahsPage() {
  const { lang, t, pick } = useLanguage();

  const [khutbahs, setKhutbahs] = useState<JummahKhutbah[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'UPCOMING' | 'COMPLETED'>('ALL');
  const [dateFilter, setDateFilter] = useState('');

  useEffect(() => {
    const fetchKhutbahs = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/khutbahs');
        const list = Array.isArray(res.data?.data)
          ? res.data.data
          : res.data?.data?.khutbahs || [];
        setKhutbahs(list);
      } catch {
        setError(
          t(
            'খুতবা আর্কাইভ লোড করতে সমস্যা হয়েছে। ব্যাকএন্ড সার্ভার চালু আছে কি না যাচাই করুন।',
            'Failed to load khutbah archive. Please verify the backend server is running.'
          )
        );
      } finally {
        setLoading(false);
      }
    };

    fetchKhutbahs();
  }, [t]);

  const filteredKhutbahs = useMemo(() => {
    return khutbahs.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) {
        return false;
      }
      if (dateFilter && !item.khutbah_date.startsWith(dateFilter)) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const topicBn = (item.topic_bn || '').toLowerCase();
        const topicEn = (item.topic_en || '').toLowerCase();
        const khatibBn = (item.khatib_name_bn || '').toLowerCase();
        const khatibEn = (item.khatib_name_en || '').toLowerCase();
        const summaryBn = (item.summary_bn || '').toLowerCase();
        const summaryEn = (item.summary_en || '').toLowerCase();

        return (
          topicBn.includes(q) ||
          topicEn.includes(q) ||
          khatibBn.includes(q) ||
          khatibEn.includes(q) ||
          summaryBn.includes(q) ||
          summaryEn.includes(q)
        );
      }
      return true;
    });
  }, [khutbahs, statusFilter, dateFilter, searchQuery]);

  const getKeyPoints = (item: JummahKhutbah): string[] => {
    const raw = lang === 'bn' ? item.key_points_bn : item.key_points_en;
    const fallback = lang === 'bn' ? item.key_points_en : item.key_points_bn;
    const target = Array.isArray(raw) && raw.length > 0 ? raw : fallback;
    return Array.isArray(target) ? target.map(String) : [];
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/30 p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              {t('জুমার খুতবা ও আর্কাইভ', 'Jummah Khutbah & Archive')}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              {t(
                'তারিখ, বিষয় বা খতিবের নাম দিয়ে আগের ও আসন্ন জুমার খুতবার সারসংক্ষেপ খুঁজুন।',
                'Search and browse upcoming and past Jummah khutbah summaries by date, topic, or khatib.'
              )}
            </p>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-6 grid gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t(
                'বিষয়, সারসংক্ষেপ বা খতিবের নাম লিখুন...',
                'Search by topic, summary, or khatib name...'
              )}
              className="w-full rounded-xl border border-slate-800 bg-slate-950/80 py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'ALL' | 'UPCOMING' | 'COMPLETED')
              }
              className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
            >
              <option value="ALL">{t('সব খুতবা', 'All Khutbahs')}</option>
              <option value="UPCOMING">{t('আসন্ন খুতবা', 'Upcoming')}</option>
              <option value="COMPLETED">{t('সম্পন্ন খুতবা', 'Completed')}</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-56 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center text-sm text-rose-200">
          {error}
        </div>
      ) : filteredKhutbahs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center">
          <p className="text-base font-medium text-slate-300">
            {t('কোনো খুতবা খুঁজে পাওয়া যায়নি।', 'No matching khutbahs found.')}
          </p>
          {(searchQuery || statusFilter !== 'ALL' || dateFilter) && (
            <button
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('ALL');
                setDateFilter('');
              }}
              className="mt-3 rounded-lg bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-emerald-400 hover:bg-slate-700"
            >
              {t('ফিল্টার রিসেট করুন', 'Reset Filters')}
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filteredKhutbahs.map((item) => {
            const keyPoints = getKeyPoints(item);
            const isCompleted = item.status === 'COMPLETED';

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-6 transition hover:border-slate-700"
              >
                <div className="space-y-3.5">
                  {/* Status + Date */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                        isCompleted
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" />
                      )}
                      {isCompleted
                        ? t('সম্পন্ন', 'Completed')
                        : t('আসন্ন', 'Upcoming')}
                    </span>

                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                      <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                      {item.khutbah_date}
                    </span>
                  </div>

                  {/* Topic */}
                  <h2 className="text-xl font-bold leading-snug text-white">
                    {pick(item, 'topic')}
                  </h2>

                  {/* Khatib & Hijri */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1.5 font-medium text-emerald-300">
                      <UserCheck className="h-3.5 w-3.5" />
                      {pick(item, 'khatib_name')}
                    </span>
                    {pick(item, 'hijri_date') && (
                      <span className="text-slate-400">{pick(item, 'hijri_date')}</span>
                    )}
                  </div>

                  {/* Summary */}
                  {pick(item, 'summary') && (
                    <p className="pt-1 text-sm leading-relaxed text-slate-300">
                      {pick(item, 'summary')}
                    </p>
                  )}

                  {/* Key Points */}
                  {keyPoints.length > 0 && (
                    <div className="rounded-xl border border-slate-800/90 bg-slate-950/70 p-4">
                      <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                        <ListChecks className="h-4 w-4" />
                        <span>{t('মূল আলোচনা', 'Key Takeaways')}</span>
                      </div>
                      <ul className="space-y-1.5 text-xs leading-relaxed text-slate-300">
                        {keyPoints.map((pt, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}