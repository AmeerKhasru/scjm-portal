import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  BookOpen,
  Bell,
  Calendar,
  MapPin,
  ArrowRight,
  AlertTriangle,
  Sparkles,
  MessageCircleQuestion,
  Wallet,
  Trophy,
} from 'lucide-react';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';
import type {
  PrayerSchedule,
  JummahKhutbah,
  MosqueEvent,
  Notice,
} from '../types/portal';

function formatTime12h(timeStr?: string): string {
  if (!timeStr) return '--:--';
  const [hourStr, minuteStr] = timeStr.split(':');
  const hour = Number(hourStr);
  if (Number.isNaN(hour)) return timeStr;
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${String(hour12).padStart(2, '0')}:${minuteStr} ${period}`;
}

export function HomePage() {
  const { lang, t, pick } = useLanguage();

  const [schedule, setSchedule] = useState<PrayerSchedule | null>(null);
  const [upcomingKhutbah, setUpcomingKhutbah] = useState<JummahKhutbah | null>(null);
  const [latestCompleted, setLatestCompleted] = useState<JummahKhutbah | null>(null);
  const [events, setEvents] = useState<MosqueEvent[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [scheduleRes, khutbahRes, eventsRes, noticesRes] = await Promise.allSettled([
          api.get('/community/prayer-schedule'),
          api.get('/khutbahs/dashboard-highlights'),
          api.get('/community/events'),
          api.get('/community/notices'),
        ]);

        if (scheduleRes.status === 'fulfilled') {
          setSchedule(scheduleRes.value.data?.data || null);
        }
        if (khutbahRes.status === 'fulfilled') {
          const kData = khutbahRes.value.data?.data || {};
          setUpcomingKhutbah(kData.upcoming || null);
          setLatestCompleted(kData.latestCompleted || null);
        }
        if (eventsRes.status === 'fulfilled') {
          setEvents(eventsRes.value.data?.data || []);
        }
        if (noticesRes.status === 'fulfilled') {
          setNotices(noticesRes.value.data?.data || []);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const urgentNotices = notices.filter((n) => n.is_urgent);

  const prayerRows = schedule
    ? [
        {
          name: t('ফজর', 'Fajr'),
          adhan: formatTime12h(schedule.fajr_adhan),
          jamaat: formatTime12h(schedule.fajr_jamaat),
        },
        {
          name: t('জোহর', 'Dhuhr'),
          adhan: formatTime12h(schedule.dhuhr_adhan),
          jamaat: formatTime12h(schedule.dhuhr_jamaat),
        },
        {
          name: t('আসর', 'Asr'),
          adhan: formatTime12h(schedule.asr_adhan),
          jamaat: formatTime12h(schedule.asr_jamaat),
        },
        {
          name: t('মাগরিব', 'Maghrib'),
          adhan: formatTime12h(schedule.maghrib_adhan),
          jamaat: formatTime12h(schedule.maghrib_jamaat),
        },
        {
          name: t('এশা', 'Isha'),
          adhan: formatTime12h(schedule.isha_adhan),
          jamaat: formatTime12h(schedule.isha_jamaat),
        },
      ]
    : [];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      {urgentNotices.length > 0 && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div className="space-y-1">
              <span className="inline-block rounded-md bg-amber-500/20 px-2 py-0.5 text-xs font-semibold text-amber-300">
                {t('জরুরি ঘোষণা', 'Urgent Notice')}
              </span>
              <h2 className="text-base font-bold text-amber-100">
                {pick(urgentNotices[0], 'title')}
              </h2>
              <p className="text-sm text-amber-200/80">
                {pick(urgentNotices[0], 'body')}
              </p>
            </div>
          </div>
        </div>
      )}

      <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 p-6 sm:p-10">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {schedule
                ? pick(schedule, 'hijri_date')
                : t('ছাদেক নগর কেন্দ্রীয় জামে মসজিদ পোর্টাল', 'Sadek Nagar Central Jame Mosque Portal')}
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
            {t('আসসালামু আলাইকুম ওয়া রাহমাতুল্লাহ', 'Assalamu Alaikum Wa Rahmatullah')}
          </h1>

          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            {t(
              'সাদেক নগর কেন্দ্রীয় জামে মসজিদের দৈনিক জামাতের সময়সূচি, জুমার খুতবার আলোচনা, যুব ও শিশুদের নামাজ ক্যাম্পেইন, দ্বীনি প্রশ্নোত্তর এবং মসজিদ তহবিলের স্বচ্ছ হিসাব এক প্ল্যাটফর্মে।',
              'Daily congregation timings, Jummah khutbah summaries, youth & kids namaz campaigns, anonymous Q&A with the Imam, and transparent mosque fund ledgers in one place.'
            )}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/khutbahs"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
            >
              <BookOpen className="h-4 w-4" />
              <span>{t('খুতবা আর্কাইভ দেখুন', 'Explore Khutbah Archive')}</span>
            </Link>
            <Link
              to="/qna"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-emerald-500/40 hover:text-emerald-300"
            >
              <MessageCircleQuestion className="h-4 w-4 text-emerald-400" />
              <span>{t('ইমামকে প্রশ্ন করুন', 'Ask the Imam')}</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-5">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">
                  {t('জামাতের সময়সূচি', 'Jamaat Schedule')}
                </h2>
                {schedule && (
                  <p className="text-xs text-slate-400">
                    {t('কার্যকর তারিখ:', 'Effective:')} {schedule.effective_date}
                  </p>
                )}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="h-11 animate-pulse rounded-xl bg-slate-800/70" />
              ))}
            </div>
          ) : schedule ? (
            <div className="space-y-2.5">
              <div className="grid grid-cols-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <span>{t('ওয়াক্ত', 'Prayer')}</span>
                <span className="text-center">{t('আজান', 'Adhan')}</span>
                <span className="text-right">{t('জামাত', 'Jamaat')}</span>
              </div>

              {prayerRows.map((row) => (
                <div
                  key={row.name}
                  className="grid grid-cols-3 items-center rounded-xl border border-slate-800/80 bg-slate-950/70 px-3.5 py-2.5 text-sm"
                >
                  <span className="font-semibold text-slate-200">{row.name}</span>
                  <span className="text-center text-slate-400">{row.adhan}</span>
                  <span className="text-right font-bold text-emerald-400">{row.jamaat}</span>
                </div>
              ))}

              <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-emerald-300">
                    {t('পবিত্র জুমা', 'Jummah Prayer')}
                  </span>
                  <span className="text-xs font-medium text-emerald-200">
                    {t('খুতবা:', 'Khutbah:')} {formatTime12h(schedule.jummah_khutbah)}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-xs text-slate-300">
                  <span>
                    {t('আজান:', 'Adhan:')} {formatTime12h(schedule.jummah_adhan)}
                  </span>
                  <span className="font-bold text-white">
                    {t('জামাত:', 'Jamaat:')} {formatTime12h(schedule.jummah_jamaat)}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-sm text-slate-400">
              {t('এখনো নামাজের সময়সূচি যুক্ত করা হয়নি।', 'Prayer schedule has not been published yet.')}
            </p>
          )}
        </div>

        <div className="flex flex-col justify-between gap-6 lg:col-span-7">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
                <BookOpen className="h-3.5 w-3.5" />
                {t('আসন্ন জুমার খুতবা', 'Upcoming Jummah Khutbah')}
              </span>
              {upcomingKhutbah && (
                <span className="text-xs text-slate-400">{upcomingKhutbah.khutbah_date}</span>
              )}
            </div>

            {upcomingKhutbah ? (
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-white">
                  {pick(upcomingKhutbah, 'topic')}
                </h3>
                <p className="text-sm text-emerald-300">
                  {t('খতিব:', 'Khatib:')} {pick(upcomingKhutbah, 'khatib_name')}
                </p>
                {pick(upcomingKhutbah, 'hijri_date') && (
                  <p className="text-xs text-slate-400">
                    {pick(upcomingKhutbah, 'hijri_date')}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-slate-400">
                {t(
                  'আগামী জুমার খুতবার বিষয় শীঘ্রই ঘোষণা করা হবে।',
                  'Upcoming Jummah khutbah topic will be announced soon.'
                )}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-300">
                {t('সর্বশেষ জুমার সারসংক্ষেপ', 'Latest Khutbah Summary')}
              </span>
              <Link
                to="/khutbahs"
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
              >
                <span>{t('সব খুতবা', 'All Khutbahs')}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {latestCompleted ? (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-slate-100">
                    {pick(latestCompleted, 'topic')}
                  </h3>
                  <span className="text-xs text-slate-400">{latestCompleted.khutbah_date}</span>
                </div>
                <p className="line-clamp-3 text-sm leading-relaxed text-slate-300">
                  {pick(latestCompleted, 'summary') ||
                    t('সারসংক্ষেপ যুক্ত করা হচ্ছে...', 'Summary is being updated...')}
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-400">
                {t(
                  'আর্কাইভে এখনো কোনো সমাপ্ত খুতবার সারসংক্ষেপ নেই।',
                  'No completed khutbah summary available in the archive yet.'
                )}
              </p>
            )}
          </div>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-3">
        <Link
          to="/campaigns"
          className="group rounded-2xl border border-slate-800 bg-slate-900/50 p-5 transition hover:border-emerald-500/40 hover:bg-slate-900"
        >
          <Trophy className="h-6 w-6 text-amber-400" />
          <h3 className="mt-3 font-bold text-white group-hover:text-emerald-400">
            {t('নামাজ ক্যাম্পেইন ও চ্যালেঞ্জ', 'Namaz Campaigns & Challenges')}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            {t(
              '৪০ দিন ফজর জামাত চ্যালেঞ্জে অংশ নিন এবং লাইভ লিডারবোর্ড দেখুন।',
              'Join the 40-day Fajr Jamaat challenge and track the live leaderboard.'
            )}
          </p>
        </Link>

        <Link
          to="/qna"
          className="group rounded-2xl border border-slate-800 bg-slate-900/50 p-5 transition hover:border-emerald-500/40 hover:bg-slate-900"
        >
          <MessageCircleQuestion className="h-6 w-6 text-emerald-400" />
          <h3 className="mt-3 font-bold text-white group-hover:text-emerald-400">
            {t('নাম প্রকাশে অনিচ্ছুক প্রশ্নোত্তর', 'Anonymous Islamic Q&A')}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            {t(
              'লগইন ছাড়াই দ্বীনি প্রশ্ন জমা দিন এবং ট্র্যাকিং কোড দিয়ে উত্তর দেখুন।',
              'Submit questions without login and check answers via your tracking code.'
            )}
          </p>
        </Link>

        <Link
          to="/finance"
          className="group rounded-2xl border border-slate-800 bg-slate-900/50 p-5 transition hover:border-emerald-500/40 hover:bg-slate-900"
        >
          <Wallet className="h-6 w-6 text-sky-400" />
          <h3 className="mt-3 font-bold text-white group-hover:text-emerald-400">
            {t('স্বচ্ছ তহবিল ও হিসাব', 'Transparent Fund & Ledger')}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            {t(
              'সাধারণ, যাকাত ও উন্নয়ন তহবিলের আয়-ব্যয়ের স্বচ্ছ হিসাব দেখুন।',
              'View separate balances and verified ledger entries for General, Zakat & Development funds.'
            )}
          </p>
        </Link>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <Bell className="h-5 w-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">
              {t('মসজিদ নোটিস বোর্ড', 'Mosque Notice Board')}
            </h2>
          </div>

          {notices.length > 0 ? (
            <div className="space-y-3">
              {notices.slice(0, 4).map((notice) => (
                <div
                  key={notice.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-100">
                      {pick(notice, 'title')}
                    </h3>
                    {notice.is_urgent && (
                      <span className="shrink-0 rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        {t('জরুরি', 'URGENT')}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {pick(notice, 'body')}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">
              {t('বর্তমানে কোনো সক্রিয় নোটিস নেই।', 'No active notices at the moment.')}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <Calendar className="h-5 w-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-white">
              {t('আসন্ন কর্মসূচি ও ইভেন্ট', 'Upcoming Events & Programs')}
            </h2>
          </div>

          {events.length > 0 ? (
            <div className="space-y-3">
              {events.slice(0, 4).map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 p-4"
                >
                  <h3 className="text-sm font-bold text-slate-100">
                    {pick(ev, 'title')}
                  </h3>
                  {pick(ev, 'description') && (
                    <p className="mt-1 text-xs text-slate-400">
                      {pick(ev, 'description')}
                    </p>
                  )}
                  <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-emerald-400">
                    <span>
                      {new Date(ev.event_datetime).toLocaleString(
                        lang === 'bn' ? 'bn-BD' : 'en-US',
                        {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        }
                      )}
                    </span>
                    {pick(ev, 'location') && (
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <MapPin className="h-3.5 w-3.5" />
                        {pick(ev, 'location')}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">
              {t('শীঘ্রই নতুন কর্মসূচি যুক্ত হবে।', 'Upcoming programs will be listed soon.')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}