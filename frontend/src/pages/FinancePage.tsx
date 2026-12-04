import { useEffect, useState, useMemo } from 'react';
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  Filter,
} from 'lucide-react';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';
import type { FundBalance, LedgerTransaction } from '../types/portal';

function formatBDT(val: number | string | undefined, lang: 'bn' | 'en'): string {
  const num = Number(val || 0);
  const formatted = Number.isNaN(num)
    ? '0.00'
    : num.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
  return lang === 'bn' ? `৳ ${formatted}` : `BDT ${formatted}`;
}

export function FinancePage() {
  const { lang, t, pick } = useLanguage();

  const [funds, setFunds] = useState<FundBalance[]>([]);
  const [transactions, setTransactions] = useState<LedgerTransaction[]>([]);
  const [selectedFundCode, setSelectedFundCode] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchFinanceData = async () => {
      setLoading(true);
      setError('');
      try {
        const [summaryRes, ledgerRes] = await Promise.allSettled([
          api.get('/finance/summary'),
          api.get('/finance/ledger'),
        ]);

        if (summaryRes.status === 'fulfilled') {
          const sData = summaryRes.value.data?.data;
          const fundList = Array.isArray(sData) ? sData : sData?.funds || [];
          setFunds(fundList);
        }

        if (ledgerRes.status === 'fulfilled') {
          const lData = ledgerRes.value.data?.data;
          const txList = Array.isArray(lData) ? lData : lData?.transactions || [];
          setTransactions(txList);
        }
      } catch {
        setError(
          t(
            'তহবিলের হিসাব লোড করা যায়নি।',
            'Unable to load finance and ledger summary.'
          )
        );
      } finally {
        setLoading(false);
      }
    };

    fetchFinanceData();
  }, [t]);

  const filteredTransactions = useMemo(() => {
    const approvedOnly = transactions.filter(
      (tx) => !tx.status || tx.status === 'APPROVED'
    );
    if (selectedFundCode === 'ALL') return approvedOnly;
    return approvedOnly.filter((tx) => tx.fund_code === selectedFundCode);
  }, [transactions, selectedFundCode]);

  const totalBalance = useMemo(() => {
    return funds.reduce((acc, f) => acc + Number(f.balance || 0), 0);
  }, [funds]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950/25 p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-400 ring-1 ring-sky-500/30">
            <Wallet className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              {t('তহবিল ও স্বচ্ছ হিসাব', 'Funds & Transparent Ledger')}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              {t(
                'মসজিদের প্রতিটি তহবিলের অনুমোদিত জমা ও খরচের হিসাব জনসম্মুখে উন্মুক্ত।',
                'Publicly transparent balances and approved income/expense entries across mosque funds.'
              )}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3.5">
          <p className="text-xs font-medium text-emerald-300">
            {t('সর্বমোট তহবিল স্থিতি', 'Total Combined Balance')}
          </p>
          <p className="mt-0.5 text-xl font-bold text-white">
            {formatBDT(totalBalance, lang)}
          </p>
        </div>
      </div>

      {/* Fund Cards */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-36 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center text-sm text-rose-200">
          {error}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-3">
          {funds.map((fund) => {
            const isSelected = selectedFundCode === fund.code;
            return (
              <button
                key={fund.id || fund.code}
                type="button"
                onClick={() =>
                  setSelectedFundCode((prev) => (prev === fund.code ? 'ALL' : fund.code))
                }
                className={`rounded-2xl border p-5 text-left transition ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-950/25'
                    : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                    {fund.code}
                  </span>
                  {isSelected && (
                    <span className="text-xs font-semibold text-emerald-400">
                      {t('ফিল্টার সক্রিয়', 'Filtered')}
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-base font-bold text-white">
                  {pick(fund, 'name')}
                </h2>

                <p className="mt-2 text-2xl font-bold text-emerald-400">
                  {formatBDT(fund.balance, lang)}
                </p>

                <div className="mt-3 flex items-center justify-between border-t border-slate-800/80 pt-2.5 text-xs text-slate-400">
                  <span>
                    {t('জমা:', 'Credit:')} {formatBDT(fund.total_credit, lang)}
                  </span>
                  <span>
                    {t('খরচ:', 'Debit:')} {formatBDT(fund.total_debit, lang)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Ledger Table / Entries */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-white">
              {t('অনুমোদিত লেনদেনের তালিকা', 'Approved Ledger Entries')}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              value={selectedFundCode}
              onChange={(e) => setSelectedFundCode(e.target.value)}
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 outline-none focus:border-emerald-500"
            >
              <option value="ALL">{t('সব তহবিল', 'All Funds')}</option>
              {funds.map((f) => (
                <option key={f.code} value={f.code}>
                  {pick(f, 'name')}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-sm text-slate-400">
            {t(
              'এই তহবিলে এখনো কোনো অনুমোদিত লেনদেন দেখানো হয়নি।',
              'No approved ledger transactions found for this selection.'
            )}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                  <th className="pb-3 pr-4">{t('তারিখ', 'Date')}</th>
                  <th className="pb-3 pr-4">{t('খাত ও বিবরণ', 'Category & Note')}</th>
                  <th className="pb-3 pr-4">{t('তহবিল', 'Fund')}</th>
                  <th className="pb-3 pr-4">{t('ধরন', 'Type')}</th>
                  <th className="pb-3 text-right">{t('পরিমাণ', 'Amount')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredTransactions.map((tx) => {
                  const isCredit = tx.entry_type === 'CREDIT';
                  return (
                    <tr key={tx.id} className="hover:bg-slate-950/50">
                      <td className="whitespace-nowrap py-3.5 pr-4 text-xs text-slate-400">
                        {tx.transaction_date}
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-slate-100">
                          {pick(tx, 'category')}
                        </p>
                        {tx.note && (
                          <p className="mt-0.5 text-xs text-slate-400">{tx.note}</p>
                        )}
                        {tx.receipt_code && (
                          <p className="mt-0.5 text-[11px] text-emerald-400/90">
                            #{tx.receipt_code}
                          </p>
                        )}
                      </td>
                      <td className="whitespace-nowrap py-3.5 pr-4 text-xs text-slate-300">
                        {tx.fund_code || '-'}
                      </td>
                      <td className="whitespace-nowrap py-3.5 pr-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isCredit
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-rose-500/15 text-rose-400'
                          }`}
                        >
                          {isCredit ? (
                            <ArrowDownLeft className="h-3.5 w-3.5" />
                          ) : (
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          )}
                          {isCredit ? t('জমা', 'Credit') : t('খরচ', 'Debit')}
                        </span>
                      </td>
                      <td
                        className={`whitespace-nowrap py-3.5 text-right font-bold ${
                          isCredit ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isCredit ? '+' : '-'} {formatBDT(tx.amount, lang)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}