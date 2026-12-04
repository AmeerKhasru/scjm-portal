export interface PrayerSchedule {
  id: string;
  effective_date: string;
  hijri_date_bn: string;
  hijri_date_en: string;
  fajr_adhan: string;
  fajr_jamaat: string;
  dhuhr_adhan: string;
  dhuhr_jamaat: string;
  asr_adhan: string;
  asr_jamaat: string;
  maghrib_adhan: string;
  maghrib_jamaat: string;
  isha_adhan: string;
  isha_jamaat: string;
  jummah_adhan: string;
  jummah_khutbah: string;
  jummah_jamaat: string;
}

export interface JummahKhutbah {
  id: string;
  khutbah_date: string;
  hijri_date_bn?: string;
  hijri_date_en?: string;
  khatib_name_bn: string;
  khatib_name_en: string;
  topic_bn: string;
  topic_en: string;
  summary_bn?: string;
  summary_en?: string;
  key_points_bn?: string[];
  key_points_en?: string[];
  status: 'UPCOMING' | 'COMPLETED';
}

export interface MosqueEvent {
  id: string;
  title_bn: string;
  title_en: string;
  description_bn?: string;
  description_en?: string;
  event_datetime: string;
  location_bn?: string;
  location_en?: string;
  is_published: boolean;
}

export interface Notice {
  id: string;
  title_bn: string;
  title_en: string;
  body_bn: string;
  body_en: string;
  is_urgent: boolean;
  expires_at?: string;
  created_at: string;
}

export interface FundBalance {
  id: string;
  code: string;
  name_bn: string;
  name_en: string;
  total_credit: number | string;
  total_debit: number | string;
  balance: number | string;
}

export interface LedgerTransaction {
  id: string;
  fund_id: string;
  fund_code?: string;
  fund_name_bn?: string;
  fund_name_en?: string;
  entry_type: 'CREDIT' | 'DEBIT';
  amount: number | string;
  category_bn: string;
  category_en: string;
  note?: string;
  voucher_url?: string;
  receipt_code?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  transaction_date: string;
  created_at: string;
}

export interface NamazCampaign {
  id: string;
  title_bn: string;
  title_en: string;
  description_bn?: string;
  description_en?: string;
  prayer_type: string;
  target_days: number;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export interface CampaignParticipant {
  id: string;
  campaign_id: string;
  participant_code: string;
  display_name: string;
  age_group?: string;
  total_checkins: number;
  current_streak: number;
  last_checkin_date?: string;
}

export interface AnonymousQuestion {
  id: string;
  tracking_code: string;
  category_bn?: string;
  category_en?: string;
  question_text: string;
  answer_text_bn?: string;
  answer_text_en?: string;
  status: 'PENDING' | 'ANSWERED' | 'PUBLISHED';
  created_at: string;
  answered_at?: string;
}