import { pool } from './db.js';

const schemaSQL = `
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('ADMIN', 'MODERATOR');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE khutbah_status AS ENUM ('UPCOMING', 'COMPLETED');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE campaign_type AS ENUM ('CHALLENGE', 'COMMUNITY_GOAL', 'AWARENESS');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE campaign_status AS ENUM ('UPCOMING', 'ACTIVE', 'COMPLETED');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE question_status AS ENUM ('PENDING', 'ANSWERED', 'PUBLISHED', 'REJECTED');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE entry_type AS ENUM ('DEBIT', 'CREDIT');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE approval_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- 1. Users (Admin & Moderator only)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'MODERATOR',
    designation_bn VARCHAR(100),
    designation_en VARCHAR(100),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Prayer Schedules
CREATE TABLE IF NOT EXISTS prayer_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    effective_date DATE NOT NULL DEFAULT CURRENT_DATE,
    hijri_date_bn VARCHAR(100) NOT NULL,
    hijri_date_en VARCHAR(100) NOT NULL,
    fajr_adhan TIME NOT NULL,
    fajr_jamaat TIME NOT NULL,
    dhuhr_adhan TIME NOT NULL,
    dhuhr_jamaat TIME NOT NULL,
    asr_adhan TIME NOT NULL,
    asr_jamaat TIME NOT NULL,
    maghrib_adhan TIME NOT NULL,
    maghrib_jamaat TIME NOT NULL,
    isha_adhan TIME NOT NULL,
    isha_jamaat TIME NOT NULL,
    jummah_adhan TIME NOT NULL,
    jummah_khutbah TIME NOT NULL,
    jummah_jamaat TIME NOT NULL,
    updated_by UUID REFERENCES users(id),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Date-Wise Jummah Khutbah & Archive
CREATE TABLE IF NOT EXISTS jummah_khutbahs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    khutbah_date DATE UNIQUE NOT NULL,
    hijri_date_bn VARCHAR(100),
    hijri_date_en VARCHAR(100),
    khatib_name_bn VARCHAR(150) NOT NULL,
    khatib_name_en VARCHAR(150) NOT NULL,
    topic_bn VARCHAR(255) NOT NULL,
    topic_en VARCHAR(255) NOT NULL,
    summary_bn TEXT,
    summary_en TEXT,
    key_points_bn JSONB DEFAULT '[]'::jsonb,
    key_points_en JSONB DEFAULT '[]'::jsonb,
    status khutbah_status NOT NULL DEFAULT 'UPCOMING',
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_khutbah_date ON jummah_khutbahs(khutbah_date DESC);

-- 4. Mosque Events
CREATE TABLE IF NOT EXISTS mosque_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title_bn VARCHAR(255) NOT NULL,
    title_en VARCHAR(255) NOT NULL,
    description_bn TEXT,
    description_en TEXT,
    event_datetime TIMESTAMPTZ NOT NULL,
    location_bn VARCHAR(150) DEFAULT 'সাদেক নগর কেন্দ্রীয় জামে মসজিদ',
    location_en VARCHAR(150) DEFAULT 'Sadek Nagar Central Jame Mosque',
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Notice Board
CREATE TABLE IF NOT EXISTS notices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title_bn VARCHAR(255) NOT NULL,
    title_en VARCHAR(255) NOT NULL,
    body_bn TEXT NOT NULL,
    body_en TEXT NOT NULL,
    is_urgent BOOLEAN NOT NULL DEFAULT FALSE,
    expires_at TIMESTAMPTZ,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Namaz Campaigns & Check-ins
CREATE TABLE IF NOT EXISTS campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type campaign_type NOT NULL,
    status campaign_status NOT NULL DEFAULT 'ACTIVE',
    title_bn VARCHAR(255) NOT NULL,
    title_en VARCHAR(255) NOT NULL,
    description_bn TEXT NOT NULL,
    description_en TEXT NOT NULL,
    reward_note_bn VARCHAR(255),
    reward_note_en VARCHAR(255),
    target_days INT DEFAULT 40,
    current_progress INT DEFAULT 0,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS campaign_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    participant_name VARCHAR(120) NOT NULL,
    age INT,
    guardian_phone VARCHAR(30),
    total_days_completed INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS campaign_checkins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    participant_id UUID NOT NULL REFERENCES campaign_participants(id) ON DELETE CASCADE,
    checkin_date DATE NOT NULL DEFAULT CURRENT_DATE,
    marked_by UUID REFERENCES users(id),
    UNIQUE(participant_id, checkin_date)
);

-- 7. Anonymous Q&A (No Login Required)
CREATE TABLE IF NOT EXISTS anonymous_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tracking_code VARCHAR(20) UNIQUE NOT NULL,
    asker_name VARCHAR(100),
    is_anonymous BOOLEAN NOT NULL DEFAULT TRUE,
    question_text TEXT NOT NULL,
    answer_text_bn TEXT,
    answer_text_en TEXT,
    status question_status NOT NULL DEFAULT 'PENDING',
    answered_by UUID REFERENCES users(id),
    published_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    answered_at TIMESTAMPTZ
);

-- 8. Separate Finance / Ledger Module
CREATE TABLE IF NOT EXISTS funds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(30) UNIQUE NOT NULL,
    name_bn VARCHAR(100) NOT NULL,
    name_en VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS ledger_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    idempotency_key VARCHAR(100) UNIQUE NOT NULL,
    fund_id UUID NOT NULL REFERENCES funds(id),
    entry_type entry_type NOT NULL,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    category_bn VARCHAR(120) NOT NULL,
    category_en VARCHAR(120) NOT NULL,
    note TEXT,
    voucher_url TEXT,
    receipt_code VARCHAR(40) UNIQUE,
    status approval_status NOT NULL DEFAULT 'PENDING',
    entered_by UUID NOT NULL REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed Default Funds
INSERT INTO funds (code, name_bn, name_en)
VALUES
  ('GENERAL', 'সাধারণ দান তহবিল', 'General Donation Fund'),
  ('ZAKAT', 'যাকাত তহবিল', 'Zakat Fund'),
  ('DEVELOPMENT', 'মসজিদ উন্নয়ন ও নির্মাণ তহবিল', 'Development & Construction Fund')
ON CONFLICT (code) DO NOTHING;
`;

export const initializeDatabase = async (): Promise<void> => {
  try {
    await pool.query(schemaSQL);
    console.log('✅ PostgreSQL tables & enums verified/created successfully.');
  } catch (error) {
    console.error('❌ Failed to initialize database schema:', error);
    throw error;
  }
};

export const initDb = initializeDatabase;
export default initializeDatabase;