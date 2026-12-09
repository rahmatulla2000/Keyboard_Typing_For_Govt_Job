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
  createdAt: Date;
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
      createdAt: params.createdAt,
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
      createdAt: params.createdAt,
      isActive: true,
    },
  });

  // Replace existing demo session/result so WPM caps (<=40 BN, <=50 EN) & modes stay exact
  await prisma.typingResult.deleteMany({ where: { userId: user.id } });
  await prisma.typingSession.deleteMany({ where: { userId: user.id } });

  const now = Date.now();
  const offsets = [
    { deltaWpm: 0, deltaAcc: 0, isTest: true, duration: 300, hoursAgo: 2 },
    { deltaWpm: -1.4, deltaAcc: -0.4, isTest: true, duration: 180, hoursAgo: 26 },
    { deltaWpm: -2.2, deltaAcc: -0.8, isTest: false, duration: 120, hoursAgo: 51 },
    { deltaWpm: -3.1, deltaAcc: -1.1, isTest: true, duration: 300, hoursAgo: 76 },
    { deltaWpm: -3.9, deltaAcc: -1.5, isTest: false, duration: 120, hoursAgo: 102 },
  ];

  for (let idx = 0; idx < offsets.length; idx++) {
    const cfg = offsets[idx];
    const sWpm = Math.max(10, Math.round((params.wpm + cfg.deltaWpm) * 10) / 10);
    const sAcc = Math.max(75, Math.min(100, Math.round((params.accuracy + cfg.deltaAcc) * 10) / 10));
    const cpm = Math.round(sWpm * 5);
    const correct = Math.round((cpm * cfg.duration) / 60);
    const incorrect = Math.max(0, Math.round(correct * ((100 - sAcc) / 100)));
    const createdAt = new Date(now - cfg.hoursAgo * 60 * 60 * 1000);

    const session = await prisma.typingSession.create({
      data: {
        userId: user.id,
        mode: params.mode,
        duration: cfg.duration,
        timeSpent: cfg.duration,
        wpm: sWpm,
        cpm,
        accuracy: sAcc,
        correct,
        incorrect,
        backspaces: Math.floor(incorrect / 2),
        isTest: cfg.isTest,
        isComplete: true,
        createdAt,
      },
    });

    if (idx === 0) {
      await prisma.typingResult.create({
        data: {
          userId: user.id,
          sessionId: session.id,
          wpm: sWpm,
          accuracy: sAcc,
          xpEarned: Math.round(20 + sWpm * 2),
          isPersonalBest: true,
          createdAt,
        },
      });
    }
  }
}

const BN_LAST_ROMAN = ['islam', 'akter', 'hasan', 'jahan', 'hossain'];

function randomJoinDate(): Date {
  const daysAgo = 15 + Math.floor(Math.random() * 345); // 15 to 360 days ago
  const hoursAgo = Math.floor(Math.random() * 24);
  const minsAgo = Math.floor(Math.random() * 60);
  return new Date(Date.now() - ((daysAgo * 24 + hoursAgo) * 60 + minsAgo) * 60 * 1000);
}

function makeUniqueUsername(first: string, last: string, used: Set<string>): string {
  const f = first.toLowerCase().replace(/[^a-z0-9]/g, '');
  const l = last.toLowerCase().replace(/[^a-z0-9]/g, '');
  const tags = ['', 'pro', 'fast', 'dev', 'type', 'bd', 'kb', 'x', 'hq'];

  for (let attempt = 0; attempt < 50; attempt++) {
    const randNum = Math.floor(11 + Math.random() * 988);
    const tag = tags[Math.floor(Math.random() * tags.length)];
    const style = Math.floor(Math.random() * 4);
    let candidate = '';
    if (style === 0) candidate = `${f}_${l.slice(0, 3)}${randNum}`;
    else if (style === 1) candidate = `${f}${randNum}`;
    else if (style === 2) candidate = tag ? `${f}_${tag}${randNum % 97}` : `${f}_${l}`;
    else candidate = `${l.slice(0, 4)}_${f}${randNum % 89}`;

    candidate = candidate.slice(0, 20);
    if (!used.has(candidate)) {
      used.add(candidate);
      return candidate;
    }
  }
  const fallback = `${f}${Math.floor(1000 + Math.random() * 8999)}`;
  used.add(fallback);
  return fallback;
}

async function main() {
  console.log('🌱 Seeding 50 Bangla (max 40 WPM) + 50 English (max 50 WPM) profiles...');
  const usedUsernames = new Set<string>();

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
      username: makeUniqueUsername(BN_ROMAN[fIdx], BN_LAST_ROMAN[lIdx], usedUsernames),
      country: 'Bangladesh',
      countryCode: 'BD',
      xpPoints,
      level: Math.max(1, Math.floor(xpPoints / 500) + 1),
      streak: Math.max(1, 35 - Math.floor(i / 2)),
      createdAt: randomJoinDate(),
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
      username: makeUniqueUsername(EN_FIRST[fIdx], EN_LAST[lIdx], usedUsernames),
      country: loc.country,
      countryCode: loc.code,
      xpPoints,
      level: Math.max(1, Math.floor(xpPoints / 500) + 1),
      streak: Math.max(1, 38 - Math.floor(i / 2)),
      createdAt: randomJoinDate(),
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
