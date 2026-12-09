/**
 * Seed 100 mixed profiles:
 * - 50 Bangla users (BIJOY / AVRO, max 40 WPM)
 * - 50 English users (ENGLISH, max 50 WPM)
 * Combined = 100 on Global Leaderboard (50/50 split)
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const BN_FIRST = [
  'আরিফুল', 'তানজিনা', 'সাকিবুল', 'নুসরাত', 'মাহমুদুল',
  'ফারজানা', 'রাকিবুল', 'সুমাইয়া', 'জাহিদুল', 'তাসনিম',
];
const BN_LAST = ['ইসলাম', 'আক্তার', 'হাসান', 'জাহান', 'হোসেন'];
const BN_ROMAN = [
  'ariful', 'tanzina', 'sakibul', 'nusrat', 'mahmud',
  'farzana', 'rakibul', 'sumaiya', 'jahidul', 'tasnim',
];

const EN_FIRST = [
  'Tanvir', 'Nadia', 'Rashed', 'Samira', 'Kamrul',
  'Maliha', 'Faisal', 'Zarin', 'Nabil', 'Sadia',
];
const EN_LAST = ['Ahmed', 'Rahman', 'Chowdhury', 'Khan', 'Hossain'];
const EN_COUNTRIES = [
  { country: 'Bangladesh', code: 'BD' },
  { country: 'Bangladesh', code: 'BD' },
  { country: 'United Kingdom', code: 'GB' },
  { country: 'United States', code: 'US' },
  { country: 'Canada', code: 'CA' },
];

async function upsertDemoUserWithTest(params: {
  email: string;
  name: string;
  username: string;
  country: string;
  countryCode: string;
  xpPoints: number;
  level: number;
  streak: number;
  mode: 'BIJOY' | 'AVRO' | 'ENGLISH';
  wpm: number;
  accuracy: number;
}) {
  const user = await prisma.user.upsert({
    where: { email: params.email },
    update: {
      name: params.name,
      username: params.username,
      xpPoints: params.xpPoints,
      level: params.level,
      streak: params.streak,
      country: params.country,
      countryCode: params.countryCode,
    },
    create: {
      name: params.name,
      username: params.username,
      email: params.email,
      passwordHash: 'DEMO_SEED_USER',
      role: 'STUDENT',
      xpPoints: params.xpPoints,
      level: params.level,
      streak: params.streak,
      country: params.country,
      countryCode: params.countryCode,
      isActive: true,
    },
  });

  // Replace existing demo session/result so WPM caps (<=40 BN, <=50 EN) & modes stay exact
  await prisma.typingResult.deleteMany({ where: { userId: user.id } });
  await prisma.typingSession.deleteMany({ where: { userId: user.id } });

  const cpm = Math.round(params.wpm * 5);
  const correct = Math.round(cpm * 5);
  const incorrect = Math.max(0, Math.round(correct * ((100 - params.accuracy) / 100)));

  const session = await prisma.typingSession.create({
    data: {
      userId: user.id,
      mode: params.mode,
      duration: 300,
      timeSpent: 300,
      wpm: params.wpm,
      cpm,
      accuracy: params.accuracy,
      correct,
      incorrect,
      backspaces: Math.floor(incorrect / 2),
      isTest: true,
      isComplete: true,
    },
  });

  await prisma.typingResult.create({
    data: {
      userId: user.id,
      sessionId: session.id,
      wpm: params.wpm,
      accuracy: params.accuracy,
      xpEarned: Math.round(20 + params.wpm * 2),
      isPersonalBest: true,
    },
  });
}

async function main() {
  console.log('🌱 Seeding 50 Bangla (max 40 WPM) + 50 English (max 50 WPM) profiles...');

  // 1-50: Bangla users (max 40 WPM: 40.0 down to 18.5 WPM)
  for (let i = 0; i < 50; i++) {
    const num = String(i + 1).padStart(2, '0');
    const fIdx = i % BN_FIRST.length;
    const lIdx = Math.floor(i / BN_FIRST.length) % BN_LAST.length;

    const wpm = Math.min(40, Math.round((40 - i * 0.43) * 10) / 10);
    const accuracy = Math.round((98.8 - (i % 8) * 0.7) * 10) / 10;
    const xpPoints = Math.max(400, 6200 - i * 95);

    await upsertDemoUserWithTest({
      email: `demo_top_${num}@banglatyping.local`,
      name: `${BN_FIRST[fIdx]} ${BN_LAST[lIdx]}`,
      username: `${BN_ROMAN[fIdx]}_bn${num}`,
      country: 'Bangladesh',
      countryCode: 'BD',
      xpPoints,
      level: Math.max(1, Math.floor(xpPoints / 500) + 1),
      streak: Math.max(1, 35 - Math.floor(i / 2)),
      mode: i % 3 === 0 ? 'AVRO' : 'BIJOY',
      wpm,
      accuracy,
    });
  }

  // 51-100: English users (max 50 WPM: 50.0 down to 24.5 WPM)
  for (let i = 0; i < 50; i++) {
    const num = String(i + 51).padStart(2, '0');
    const fIdx = i % EN_FIRST.length;
    const lIdx = Math.floor(i / EN_FIRST.length) % EN_LAST.length;
    const loc = EN_COUNTRIES[i % EN_COUNTRIES.length];

    const wpm = Math.min(50, Math.round((50 - i * 0.51) * 10) / 10);
    const accuracy = Math.round((99.2 - (i % 9) * 0.6) * 10) / 10;
    const xpPoints = Math.max(450, 6500 - i * 95);

    await upsertDemoUserWithTest({
      email: `demo_top_${num}@banglatyping.local`,
      name: `${EN_FIRST[fIdx]} ${EN_LAST[lIdx]}`,
      username: `${EN_FIRST[fIdx].toLowerCase()}_en${num}`,
      country: loc.country,
      countryCode: loc.code,
      xpPoints,
      level: Math.max(1, Math.floor(xpPoints / 500) + 1),
      streak: Math.max(1, 38 - Math.floor(i / 2)),
      mode: 'ENGLISH',
      wpm,
      accuracy,
    });
  }

  console.log('✅ Seeded 50 Bangla (<=40 WPM) + 50 English (<=50 WPM) profiles successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
