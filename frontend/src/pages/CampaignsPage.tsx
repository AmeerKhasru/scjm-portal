import { useEffect, useState, useCallback } from 'react';
import {
  Trophy,
  UserPlus,
  CheckSquare,
  Flame,
  Users,
  CalendarRange,
} from 'lucide-react';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';
import type { NamazCampaign, CampaignParticipant } from '../types/portal';

export function CampaignsPage() {
  const { t, pick } = useLanguage();

  const [campaigns, setCampaigns] = useState<NamazCampaign[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>('');
  const [leaderboard, setLeaderboard] = useState<CampaignParticipant[]>([]);
  const [loading, setLoading] = useState(true);
  const [boardLoading, setBoardLoading] = useState(false);

  // Join form state
  const [displayName, setDisplayName] = useState('');
  const [ageGroup, setAgeGroup] = useState('YOUTH');
  const [joinLoading, setJoinLoading] = useState(false);
  const [joinedCode, setJoinedCode] = useState('');
  const [joinError, setJoinError] = useState('');

  // Check-in form state
  const [participantCode, setParticipantCode] = useState('');
  const [checkinLoading, setCheckinLoading] = useState(false);
  const [checkinMessage, setCheckinMessage] = useState('');
  const [checkinError, setCheckinError] = useState('');

  const fetchCampaigns = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/campaigns');
      const list: NamazCampaign[] = Array.isArray(res.data?.data)
        ? res.data.data
        : res.data?.data?.campaigns || [];
      setCampaigns(list);

      if (list.length > 0) {
        const activeFirst = list.find((c) => c.is_active) || list[0];
        setSelectedCampaignId((prev) => prev || activeFirst.id);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchLeaderboard = useCallback(async (campaignId: string) => {
    if (!campaignId) return;
    setBoardLoading(true);
    try {
      const res = await api.get(`/campaigns/${campaignId}/leaderboard`);
      const list: CampaignParticipant[] = Array.isArray(res.data?.data)
        ? res.data.data
        : res.data?.data?.leaderboard || [];
      setLeaderboard(list);
    } catch {
      setLeaderboard([]);
    } finally {
      setBoardLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  useEffect(() => {
    if (selectedCampaignId) {
      fetchLeaderboard(selectedCampaignId);
    }
  }, [selectedCampaignId, fetchLeaderboard]);

  const selectedCampaign = campaigns.find((c) => c.id === selectedCampaignId) || null;

  const handleJoinCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaignId || !displayName.trim()) return;

    setJoinLoading(true);
    setJoinError('');
    setJoinedCode('');

    try {
      const res = await api.post(`/campaigns/${selectedCampaignId}/join`, {
        display_name: displayName.trim(),
        age_group: ageGroup,
      });
      const code =
        res.data?.data?.participant_code ||
        res.data?.data?.participant?.participant_code ||
        '';
      setJoinedCode(code);
      if (code) {
        setParticipantCode(code);
      }
      setDisplayName('');
      await fetchLeaderboard(selectedCampaignId);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ||
        t(
          'ক্যাম্পেইনে যুক্ত হতে সমস্যা হয়েছে।',
          'Could not join the campaign. Please try again.'
        );
      setJoinError(msg);
    } finally {
      setJoinLoading(false);
    }
  };

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaignId || !participantCode.trim()) return;

    setCheckinLoading(true);
    setCheckinError('');
    setCheckinMessage('');

    try {
      const res = await api.post(`/campaigns/${selectedCampaignId}/checkin`, {
        participant_code: participantCode.trim().toUpperCase(),
      });
      setCheckinMessage(
        res.data?.message ||
          t(
            'আজকের নামাজ চেক-ইন সফলভাবে রেকর্ড হয়েছে!',
            'Today’s prayer check-in recorded successfully!'
          )
      );
      await fetchLeaderboard(selectedCampaignId);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ||
        t(
          'চেক-ইন সম্পন্ন করা যায়নি। কোড বা আজকের এন্ট্রি যাচাই করুন।',
          'Check-in failed. Please verify your code or check if already checked in today.'
        );
      setCheckinError(msg);
    } finally {
      setCheckinLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/20 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white sm:text-3xl">
                {t('নামাজ ক্যাম্পেইন ও চ্যালেঞ্জ', 'Namaz Campaigns & Challenges')}
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                {t(
                  'মসজিদে জামাতের সাথে নামাজ আদায়ের ধারাবাহিকতা বজায় রাখুন, কোড নিন এবং লাইভ লিডারবোর্ড দেখুন।',
                  'Build congregation consistency, get your participant code, and track the live leaderboard.'
                )}
              </p>
            </div>
          </div>

          {campaigns.length > 0 && (
            <select
              value={selectedCampaignId}
              onChange={(e) => {
                setSelectedCampaignId(e.target.value);
                setJoinedCode('');
                setCheckinMessage('');
                setCheckinError('');
              }}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm font-medium text-slate-100 outline-none focus:border-emerald-500"
            >
              {campaigns.map((camp) => (
                <option key={camp.id} value={camp.id}>
                  {pick(camp, 'title')} {camp.is_active ? `(${t('চলমান', 'Active')})` : ''}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Selected Campaign Info */}
        {selectedCampaign && (
          <div className="mt-6 rounded-2xl border border-slate-800/90 bg-slate-950/70 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-white">
                {pick(selectedCampaign, 'title')}
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
                <CalendarRange className="h-3.5 w-3.5" />
                {t('লক্ষ্য:', 'Target:')} {selectedCampaign.target_days}{' '}
                {t('দিন', 'Days')} • {selectedCampaign.prayer_type}
              </span>
            </div>
            {pick(selectedCampaign, 'description') && (
              <p className="mt-2 text-sm text-slate-300">
                {pick(selectedCampaign, 'description')}
              </p>
            )}
            <p className="mt-2 text-xs text-slate-400">
              {t('সময়কাল:', 'Duration:')} {selectedCampaign.start_date}{' '}
              {t('থেকে', 'to')} {selectedCampaign.end_date}
            </p>
          </div>
        )}
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50" />
      ) : campaigns.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
          {t(
            'বর্তমানে কোনো নামাজ ক্যাম্পেইন চালু নেই।',
            'No namaz campaigns are available right now.'
          )}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: Join + Daily Check-in (5 cols) */}
          <div className="space-y-6 lg:col-span-5">
            {/* Join Campaign Form */}
            <form
              onSubmit={handleJoinCampaign}
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
            >
              <div className="mb-4 flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-emerald-400" />
                <h2 className="text-lg font-bold text-white">
                  {t('ক্যাম্পেইনে যুক্ত হোন', 'Join Campaign')}
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    {t('অংশগ্রহণকারীর নাম', 'Participant Name')}
                  </label>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={t('যেমন: রায়হান আহমেদ', 'e.g. Rayhan Ahmed')}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    {t('বয়স / বিভাগ', 'Age Group')}
                  </label>
                  <select
                    value={ageGroup}
                    onChange={(e) => setAgeGroup(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 outline-none focus:border-emerald-500"
                  >
                    <option value="KIDS">{t('শিশু / কিশোর', 'Kids / Junior')}</option>
                    <option value="YOUTH">{t('যুবক', 'Youth')}</option>
                    <option value="ADULT">{t('প্রাপ্তবয়স্ক / মুরুব্বি', 'Adult / Senior')}</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={joinLoading}
                  className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
                >
                  {joinLoading
                    ? t('যুক্ত হচ্ছে...', 'Joining...')
                    : t('রেজিস্ট্রেশন ও কোড নিন', 'Register & Get Code')}
                </button>

                {joinedCode && (
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
                    <p className="font-semibold">
                      {t(
                        'সফলভাবে যুক্ত হয়েছেন! দৈনিক চেক-ইনের জন্য আপনার কোড সংরক্ষণ করুন:',
                        'Registered! Save your code for daily check-ins:'
                      )}
                    </p>
                    <p className="mt-1 font-mono text-base font-bold text-emerald-300">
                      {joinedCode}
                    </p>
                  </div>
                )}

                {joinError && (
                  <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                    {joinError}
                  </p>
                )}
              </div>
            </form>

            {/* Daily Check-in Form */}
            <form
              onSubmit={handleCheckIn}
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
            >
              <div className="mb-4 flex items-center gap-2">
                <CheckSquare className="h-5 w-5 text-amber-400" />
                <h2 className="text-lg font-bold text-white">
                  {t('দৈনিক নামাজ চেক-ইন', 'Daily Prayer Check-In')}
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    {t('অংশগ্রহণকারী কোড', 'Participant Code')}
                  </label>
                  <input
                    type="text"
                    required
                    value={participantCode}
                    onChange={(e) => setParticipantCode(e.target.value)}
                    placeholder={t('যেমন: SCJM-P101', 'e.g. SCJM-P101')}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 font-mono text-sm uppercase text-slate-100 outline-none focus:border-amber-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={checkinLoading}
                  className="w-full rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-400 disabled:opacity-60"
                >
                  {checkinLoading
                    ? t('চেক-ইন হচ্ছে...', 'Checking in...')
                    : t('আজকের চেক-ইন সম্পন্ন করুন', 'Submit Today’s Check-In')}
                </button>

                {checkinMessage && (
                  <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                    {checkinMessage}
                  </p>
                )}

                {checkinError && (
                  <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                    {checkinError}
                  </p>
                )}
              </div>
            </form>
          </div>

          {/* Right Column: Live Leaderboard (7 cols) */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-7">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Users className="h-5 w-5 text-emerald-400" />
                <h2 className="text-lg font-bold text-white">
                  {t('লাইভ লিডারবোর্ড', 'Live Leaderboard')}
                </h2>
              </div>
              <span className="text-xs text-slate-400">
                {leaderboard.length} {t('অংশগ্রহণকারী', 'Participants')}
              </span>
            </div>

            {boardLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div key={n} className="h-14 animate-pulse rounded-xl bg-slate-800/70" />
                ))}
              </div>
            ) : leaderboard.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-sm text-slate-400">
                {t(
                  'এই ক্যাম্পেইনে এখনো কোনো অংশগ্রহণকারীর রেকর্ড নেই।',
                  'No participants recorded in this campaign yet.'
                )}
              </p>
            ) : (
              <div className="space-y-2.5">
                {leaderboard.map((person, index) => {
                  const rank = index + 1;
                  const topBadge =
                    rank === 1
                      ? 'bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/40'
                      : rank === 2
                      ? 'bg-slate-300/15 text-slate-200 ring-1 ring-slate-400/30'
                      : rank === 3
                      ? 'bg-orange-500/15 text-orange-300 ring-1 ring-orange-500/30'
                      : 'bg-slate-800 text-slate-400';

                  return (
                    <div
                      key={person.id || person.participant_code}
                      className="flex items-center justify-between gap-4 rounded-xl border border-slate-800/90 bg-slate-950/70 px-4 py-3"
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${topBadge}`}
                        >
                          #{rank}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-slate-100">
                            {person.display_name}
                          </p>
                          <p className="font-mono text-[11px] text-slate-400">
                            {person.participant_code}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-right">
                        <div className="hidden items-center gap-1 text-xs text-amber-300 sm:flex">
                          <Flame className="h-3.5 w-3.5" />
                          <span>
                            {person.current_streak} {t('দিন স্ট্রিক', 'd streak')}
                          </span>
                        </div>
                        <div>
                          <p className="text-base font-bold text-emerald-400">
                            {person.total_checkins}
                          </p>
                          <p className="text-[10px] uppercase tracking-wider text-slate-500">
                            {t('মোট দিন', 'Days')}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}