/**
 * Database Seeder - Demo data for Bangla Typing platform
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  const adminHash = await bcrypt.hash('admin123', 12);
  const teacherHash = await bcrypt.hash('teacher123', 12);
  const studentHash = await bcrypt.hash('student123', 12);

  // Super Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@banglatyping.com' },
    update: {},
    create: {
      name: 'Super Admin', email: 'admin@banglatyping.com',
      passwordHash: adminHash, role: 'SUPER_ADMIN',
      xpPoints: 10000, level: 10,
    },
  });

  // Institution Admin
  const instAdmin = await prisma.user.upsert({
    where: { email: 'institution@banglatyping.com' },
    update: {},
    create: {
      name: 'রহিম উদ্দিন', email: 'institution@banglatyping.com',
      passwordHash: adminHash, role: 'INSTITUTION_ADMIN',
      xpPoints: 500,
    },
  });

  // Institution
  const institution = await prisma.institution.upsert({
    where: { slug: 'dhaka-govt-school-demo' },
    update: {},
    create: {
      name: 'Dhaka Government High School',
      nameBn: 'ঢাকা সরকারি উচ্চ বিদ্যালয়',
      slug: 'dhaka-govt-school-demo',
      city: 'Dhaka',
      email: 'info@dghschool.edu.bd',
      ownerId: instAdmin.id,
    },
  });

  // Teacher
  const teacher = await prisma.user.upsert({
    where: { email: 'teacher@banglatyping.com' },
    update: {},
    create: {
      name: 'মো. সাকিব হাসান', email: 'teacher@banglatyping.com',
      passwordHash: teacherHash, role: 'TEACHER',
      xpPoints: 2000, level: 5,
    },
  });

  // Students
  const studentData = [
    { name: 'রাহেলা বেগম', email: 'student@banglatyping.com', xp: 1600 },
    { name: 'নাফিসা আক্তার', email: 'nafisa@demo.com', xp: 2250 },
    { name: 'আব্দুল করিম', email: 'karim@demo.com', xp: 1400 },
  ];

  const students = [];
  for (const s of studentData) {
    const u = await prisma.user.upsert({
      where: { email: s.email },
      update: {},
      create: {
        name: s.name, email: s.email,
        passwordHash: studentHash, role: 'STUDENT',
        xpPoints: s.xp, level: Math.floor(s.xp / 500),
      },
    });
    students.push(u);
  }
  console.log('✓ Users created');

  // Institution members
  for (const u of [instAdmin, teacher, ...students]) {
    await prisma.institutionMember.upsert({
      where: { userId: u.id },
      update: {},
      create: { userId: u.id, institutionId: institution.id, role: u.role },
    });
  }

  // Class
  const cls = await prisma.class.upsert({
    where: { enrollCode: 'DEMO01' },
    update: {},
    create: {
      name: '৬ষ্ঠ শ্রেণি - বাংলা টাইপিং',
      description: 'ষষ্ঠ শ্রেণির শিক্ষার্থীদের জন্য বাংলা টাইপিং কোর্স',
      enrollCode: 'DEMO01',
      institutionId: institution.id,
      teacherId: teacher.id,
    },
  });

  for (const s of students) {
    await prisma.classStudent.upsert({
      where: { classId_studentId: { classId: cls.id, studentId: s.id } },
      update: {},
      create: { classId: cls.id, studentId: s.id },
    });
  }
  console.log('✓ Class created');

  // Clear old courses / replaced small-module slugs so the 4 structured Units are clean and ordered
  await prisma.lesson.deleteMany({
    where: {
      slug: {
        in: [
          'u1-vowel-sentences',
          'u1-o-aa', 'u1-i-ii', 'u1-u-uu', 'u1-ri-e-oi', 'u1-o-ou',
          'u2-ka-kha-ga', 'u2-gha-nga', 'u2-cha-chha-ja', 'u2-jha-nya',
          'u2-ta-tha-da', 'u2-dha-nna', 'u2-t-th-d', 'u2-dh-n',
          'u2-pa-pha-ba', 'u2-bha-ma', 'u2-ja-ra-la', 'u2-sha-ssa-sa', 'u2-ha-rra-yya',
          'u4-jukta-basic', 'u4-jukta-ka-da', 'u4-jukta-nya-nna', 'u4-phala', 'u4-jukta-words', 'u4-creative-sentences',
        ],
      },
    },
  });
  await prisma.course.deleteMany({
    where: {
      slug: {
        in: ['bangla-alphabet-bijoy', 'bangla-alphabet-drills', 'bangla-typing-beginner', 'bangla-typing-intermediate'],
      },
    },
  });

  // 4 Structured Units (Typing.com style)
  const unit1 = await prisma.course.upsert({
    where: { slug: 'unit-swarabarna' },
    update: { titleBn: 'স্বরবর্ণ (Vowels)', description: 'প্রতিটি স্বরবর্ণ আলাদা ও ২-৩টি একত্রে অনুশীলন', order: 1 },
    create: {
      title: 'Swarabarna (Vowels)',
      titleBn: 'স্বরবর্ণ (Vowels)',
      slug: 'unit-swarabarna',
      description: 'প্রতিটি স্বরবর্ণ আলাদা ও ২-৩টি একত্রে অনুশীলন',
      difficulty: 'BEGINNER', isPublished: true, order: 1,
    },
  });

  const unit2 = await prisma.course.upsert({
    where: { slug: 'unit-banjanbarna' },
    update: { titleBn: 'ব্যঞ্জনবর্ণ (Consonants)', description: 'প্রতিটি ব্যঞ্জনবর্ণ আলাদা ও ২-৩টি একত্রে অনুশীলন', order: 2 },
    create: {
      title: 'Banjanbarna (Consonants)',
      titleBn: 'ব্যঞ্জনবর্ণ (Consonants)',
      slug: 'unit-banjanbarna',
      description: 'প্রতিটি ব্যঞ্জনবর্ণ আলাদা ও ২-৩টি একত্রে অনুশীলন',
      difficulty: 'BEGINNER', isPublished: true, order: 2,
    },
  });

  const unit3 = await prisma.course.upsert({
    where: { slug: 'unit-mixed' },
    update: { titleBn: 'স্বর ও ব্যঞ্জন মিক্স', description: 'স্বরবর্ণ, ব্যঞ্জনবর্ণ ও কার-চিহ্ন মিক্স অনুশীলন', order: 3 },
    create: {
      title: 'Mixed Vowels & Consonants',
      titleBn: 'স্বর ও ব্যঞ্জন মিক্স',
      slug: 'unit-mixed',
      description: 'স্বরবর্ণ, ব্যঞ্জনবর্ণ ও কার-চিহ্ন মিক্স অনুশীলন',
      difficulty: 'INTERMEDIATE', isPublished: true, order: 3,
    },
  });

  const unit4 = await prisma.course.upsert({
    where: { slug: 'unit-juktakkhor' },
    update: { titleBn: 'যুক্তবর্ণ (Conjuncts)', description: 'হসন্ত, ফলা ও বাংলা যুক্তাক্ষর অনুশীলন', order: 4 },
    create: {
      title: 'Juktakkhor (Conjuncts)',
      titleBn: 'যুক্তবর্ণ (Conjuncts)',
      slug: 'unit-juktakkhor',
      description: 'হসন্ত, ফলা ও বাংলা যুক্তাক্ষর অনুশীলন',
      difficulty: 'ADVANCED', isPublished: true, order: 4,
    },
  });

  const lessonDefs = [
    // Unit 1: স্বরবর্ণ (Min 4 letters per module)
    { courseId: unit1.id, slug: 'u1-o-aa-i-ii', title: 'অ, আ, ই ও ঈ', titleBn: 'স্বরবর্ণ ১: অ, আ, ই ও ঈ', difficulty: 'BEGINNER', typingMode: 'BIJOY', order: 1, content: 'অ অ আ আ ই ই ঈ ঈ অ আ ই ঈ', xpReward: 15 },
    { courseId: unit1.id, slug: 'u1-u-uu-ri-e', title: 'উ, ঊ, ঋ ও এ', titleBn: 'স্বরবর্ণ ২: উ, ঊ, ঋ ও এ', difficulty: 'BEGINNER', typingMode: 'BIJOY', order: 2, content: 'উ উ ঊ ঊ ঋ ঋ এ এ উ ঊ ঋ এ', xpReward: 15 },
    { courseId: unit1.id, slug: 'u1-e-oi-o-ou', title: 'এ, ঐ, ও ও ঔ', titleBn: 'স্বরবর্ণ ৩: এ, ঐ, ও ও ঔ', difficulty: 'BEGINNER', typingMode: 'BIJOY', order: 3, content: 'এ এ ঐ ঐ ও ও ঔ ঔ এ ঐ ও ঔ', xpReward: 15 },
    { courseId: unit1.id, slug: 'u1-all-vowels', title: 'All Vowels Review', titleBn: 'পূর্ণ স্বরবর্ণ রিভিউ (অ – ঔ)', difficulty: 'BEGINNER', typingMode: 'BIJOY', order: 4, content: 'অ আ ই ঈ উ ঊ ঋ এ ঐ ও ঔ', xpReward: 20 },
    { courseId: unit1.id, slug: 'u1-vowel-words', title: 'Vowel-Only Words', titleBn: 'শুধু স্বরবর্ণ দিয়ে শব্দ', difficulty: 'BEGINNER', typingMode: 'BIJOY', order: 5, content: 'এই ওই উই আই আও এও অই আউ ইও ওও', xpReward: 25 },

    // Unit 2: ব্যঞ্জনবর্ণ (Min 4 letters per module — Barga groups)
    { courseId: unit2.id, slug: 'u2-ka-barga', title: 'ক-বর্গ (ক খ গ ঘ ঙ)', titleBn: 'ক-বর্গ: ক, খ, গ, ঘ ও ঙ', difficulty: 'BEGINNER', typingMode: 'BIJOY', order: 1, content: 'ক ক খ খ গ গ ঘ ঘ ঙ ঙ ক খ গ ঘ ঙ', xpReward: 15 },
    { courseId: unit2.id, slug: 'u2-cha-barga', title: 'চ-বর্গ (চ ছ জ ঝ ঞ)', titleBn: 'চ-বর্গ: চ, ছ, জ, ঝ ও ঞ', difficulty: 'BEGINNER', typingMode: 'BIJOY', order: 2, content: 'চ চ ছ ছ জ জ ঝ ঝ ঞ ঞ চ ছ জ ঝ ঞ', xpReward: 15 },
    { courseId: unit2.id, slug: 'u2-ta-barga', title: 'ট-বর্গ (ট ঠ ড ঢ ণ)', titleBn: 'ট-বর্গ: ট, ঠ, ড, ঢ ও ণ', difficulty: 'BEGINNER', typingMode: 'BIJOY', order: 3, content: 'ট ট ঠ ঠ ড ড ঢ ঢ ণ ণ ট ঠ ড ঢ ণ', xpReward: 15 },
    { courseId: unit2.id, slug: 'u2-tha-barga', title: 'ত-বর্গ (ত থ দ ধ ন)', titleBn: 'ত-বর্গ: ত, থ, দ, ধ ও ন', difficulty: 'BEGINNER', typingMode: 'BIJOY', order: 4, content: 'ত ত থ থ দ দ ধ ধ ন ন ত থ দ ধ ন', xpReward: 15 },
    { courseId: unit2.id, slug: 'u2-pa-barga', title: 'প-বর্গ (প ফ ব ভ ম)', titleBn: 'প-বর্গ: প, ফ, ব, ভ ও ম', difficulty: 'BEGINNER', typingMode: 'BIJOY', order: 5, content: 'প প ফ ফ ব ব ভ ভ ম ম প ফ ব ভ ম', xpReward: 15 },
    { courseId: unit2.id, slug: 'u2-ja-ra-la-sha', title: 'য, র, ল ও শ', titleBn: 'অন্তঃস্থ বর্ণ: য, র, ল ও শ', difficulty: 'BEGINNER', typingMode: 'BIJOY', order: 6, content: 'য য র র ল ল শ শ য র ল শ', xpReward: 15 },
    { courseId: unit2.id, slug: 'u2-ssa-sa-ha-rra', title: 'ষ, স, হ, ড়, ঢ় ও য়', titleBn: 'উষ্ম ও শেষ বর্ণ: ষ, স, হ, ড়, ঢ় ও য়', difficulty: 'BEGINNER', typingMode: 'BIJOY', order: 7, content: 'ষ ষ স স হ হ ড় ড় ঢ় ঢ় য় য় ষ স হ ড় ঢ় য়', xpReward: 20 },
    { courseId: unit2.id, slug: 'u2-consonant-words', title: 'Consonant-Only Words', titleBn: 'কার ছাড়া ব্যঞ্জন শব্দ', difficulty: 'BEGINNER', typingMode: 'BIJOY', order: 8, content: 'কলম ঘর জল ফল মন বন পথ গরম শরত নগর কমল মদন', xpReward: 20 },
    { courseId: unit2.id, slug: 'u2-consonant-sentences', title: 'Consonant-Only Sentences', titleBn: 'কার ছাড়া ব্যঞ্জন বাক্য', difficulty: 'BEGINNER', typingMode: 'BIJOY', order: 9, content: 'ঘর চল। জল ধর। কলম ধর। ফল রাখ। গরম জল। সরল মন।', xpReward: 25 },

    // Unit 3: স্বর ও ব্যঞ্জন মিক্স (Mixed + Kars)
    { courseId: unit3.id, slug: 'u3-kars-1', title: 'Kars Part 1', titleBn: 'কার-চিহ্ন ১ (া ি ী ু ূ)', difficulty: 'INTERMEDIATE', typingMode: 'BIJOY', order: 1, content: 'া া ি ি ী ী ু ু ূ ূ', xpReward: 15 },
    { courseId: unit3.id, slug: 'u3-kars-2', title: 'Kars Part 2', titleBn: 'কার-চিহ্ন ২ (ৃ ে ৈ ো)', difficulty: 'INTERMEDIATE', typingMode: 'BIJOY', order: 2, content: 'ৃ ৃ ে ে ৈ ৈ ো ো', xpReward: 15 },
    { courseId: unit3.id, slug: 'u3-mix-aa-i', title: 'Mixed আ-কার ও ই-কার', titleBn: 'ব্যঞ্জন + আ-কার ও ই-কার মিক্স', difficulty: 'INTERMEDIATE', typingMode: 'BIJOY', order: 3, content: 'কা খা গা কি খি গি চা ছি জি', xpReward: 20 },
    { courseId: unit3.id, slug: 'u3-mix-u-e', title: 'Mixed উ-কার ও এ-কার', titleBn: 'ব্যঞ্জন + উ-কার ও এ-কার মিক্স', difficulty: 'INTERMEDIATE', typingMode: 'BIJOY', order: 4, content: 'কু খু গু কে খে গে তু থু দু', xpReward: 20 },
    { courseId: unit3.id, slug: 'u3-mix-words', title: 'Mixed Words', titleBn: 'স্বর ও ব্যঞ্জন মিক্স সহজ শব্দ', difficulty: 'INTERMEDIATE', typingMode: 'BIJOY', order: 5, content: 'আমি তুমি সে আমরা কলা পাতা বই ফুল', xpReward: 25 },
    { courseId: unit3.id, slug: 'u3-creative-words', title: 'Creative Nature Words', titleBn: 'ক্রিয়েটিভ বাংলা শব্দ (প্রকৃতি ও জীবন)', difficulty: 'INTERMEDIATE', typingMode: 'BIJOY', order: 6, content: 'আকাশ বাতাস নদী সাগর পাখি ফুল চাঁদ তারা মেঘ সবুজ আলো', xpReward: 25 },
    { courseId: unit3.id, slug: 'u3-creative-sentences', title: 'Creative Sentences', titleBn: 'ক্রিয়েটিভ বাংলা বাক্য', difficulty: 'INTERMEDIATE', typingMode: 'BIJOY', order: 7, content: 'সকালে সূর্য ওঠে। পাখি গান গায়। আকাশে সাদা মেঘ ভাসে। নীল নদী বয়ে চলে।', xpReward: 30 },
    { courseId: unit3.id, slug: 'u2-random-sentences', title: 'Random Sentences', titleBn: 'র‍্যান্ডম বাক্য', difficulty: 'INTERMEDIATE', typingMode: 'BIJOY', order: 8, content: 'আকাশে পাখি ওড়ে। নদীতে নৌকা চলে। বাগানে লাল ফুল ফোটে। বাতাস ধীরে বয়ে যায়।', xpReward: 25 },
    { courseId: unit3.id, slug: 'u2-short-story', title: 'Short Stories (5 Stories)', titleBn: 'ছোট গল্প (৫টি আলাদা গল্প)', difficulty: 'INTERMEDIATE', typingMode: 'BIJOY', order: 9, content: 'সকালে সূর্য ওঠে। পাখি গান গায়। আকাশে সাদা মেঘ ভাসে। নীল নদী বয়ে চলে।', xpReward: 30 },

    // Unit 4: যুক্তবর্ণ (Complete Conjuncts Curriculum)
    { courseId: unit4.id, slug: 'u4-ka-kha', title: 'ক ও খ-এর যুক্তবর্ণ', titleBn: '১. ক ও খ-এর যুক্তবর্ণ (ক্ক, ক্ত, ক্ষ, খ্য)', difficulty: 'ADVANCED', typingMode: 'BIJOY', order: 1, content: 'আক্কেল টেক্কা ডক্টর রক্ত বক্ত্র পক্ব বাক্য চক্র ক্লান্তি পক্ষ তীক্ষ্ণ লক্ষ্মী লক্ষ্য বাক্স সখ্য খ্রিস্টান', xpReward: 25 },
    { courseId: unit4.id, slug: 'u4-ga-gha', title: 'গ ও ঘ-এর যুক্তবর্ণ', titleBn: '২. গ ও ঘ-এর যুক্তবর্ণ (গ্ধ, গ্ন, গ্র, ঘ্র)', difficulty: 'ADVANCED', typingMode: 'BIJOY', order: 2, content: 'রুগ্ণ মুগ্ধ বৈদগ্ধ্য ভগ্ন অগ্ন্যাশয় দিগ্বিজয়ী যুগ্ম ভাগ্য গ্রাম গ্র্যাজুয়েট গ্লানি কৃতঘ্ন অশ্লাঘ্য ঘ্রাণ', xpReward: 25 },
    { courseId: unit4.id, slug: 'u4-nga', title: 'ঙ-এর যুক্তবর্ণ', titleBn: '৩. ঙ-এর যুক্তবর্ণ (ঙ্ক, ঙ্খ, ঙ্গ, ঙ্ঘ)', difficulty: 'ADVANCED', typingMode: 'BIJOY', order: 3, content: 'অঙ্ক পঙ্ক্তি অঙ্ক্য আকাঙ্ক্ষা শঙ্খ অঙ্গ ব্যঙ্গ্যার্থ সঙ্ঘ দুর্লঙ্ঘ্য বাঙ্ময়', xpReward: 25 },
    { courseId: unit4.id, slug: 'u4-cha-ja', title: 'চ ও জ-এর যুক্তবর্ণ', titleBn: '৪. চ ও জ-এর যুক্তবর্ণ (চ্চ, চ্ছ, জ্জ, জ্ঞ)', difficulty: 'ADVANCED', typingMode: 'BIJOY', order: 4, content: 'বাচ্চা ইচ্ছা জলোচ্ছ্বাস উচ্ছ্রায় যাচ্ঞা প্রাচ্য বিপজ্জনক উজ্জ্বল কুজ্ঝটিকা জ্ঞান জ্বর রাজ্য বজ্র', xpReward: 25 },
    { courseId: unit4.id, slug: 'u4-nya-ta-da', title: 'ঞ, ট, ড, ড় ও ঢ-এর যুক্তবর্ণ', titleBn: '৫. ঞ, ট, ড ও ঢ-এর যুক্তবর্ণ (ঞ্চ, ট্ট, ট্র, ড্র)', difficulty: 'ADVANCED', typingMode: 'BIJOY', order: 5, content: 'অঞ্চল লাঞ্ছনা কুঞ্জ ঝঞ্ঝা চট্টগ্রাম নাট্য ট্রেন আড্ডা জাড্য ড্রাম খড়্গ ধনাঢ্য', xpReward: 25 },
    { courseId: unit4.id, slug: 'u4-nna', title: 'ণ-এর যুক্তবর্ণ', titleBn: '৬. ণ-এর যুক্তবর্ণ (ণ্ট, ণ্ঠ, ণ্ড, ণ্ণ, ণ্য)', difficulty: 'ADVANCED', typingMode: 'BIJOY', order: 6, content: 'ঘণ্টা কণ্ঠ কণ্ঠ্য গণ্ডগোল পাণ্ড্য পুণ্ড্র ষণ্ঢ বিষণ্ণ চিণ্ময় পূণ্য', xpReward: 25 },
    { courseId: unit4.id, slug: 'u4-ta-tha', title: 'ত ও থ-এর যুক্তবর্ণ', titleBn: '৭. ত ও থ-এর যুক্তবর্ণ (ত্ত, ত্ত্ব, ত্ম, ত্র, ৎস)', difficulty: 'ADVANCED', typingMode: 'BIJOY', order: 7, content: 'উত্তর সত্ত্ব উত্ত্যক্ত অশ্বত্থ যত্ন রাজত্ব আত্মা দৌরাত্ম্য সত্য ত্রাণ বৈচিত্র্য কাৎলা উৎসব পৃথ্বী পথ্য থ্রি', xpReward: 30 },
    { courseId: unit4.id, slug: 'u4-da-dha', title: 'দ ও ধ-এর যুক্তবর্ণ', titleBn: '৮. দ ও ধ-এর যুক্তবর্ণ (দ্দ, দ্ধ, দ্ব, দ্ভ, ধ্য)', difficulty: 'ADVANCED', typingMode: 'BIJOY', order: 8, content: 'উদ্গম উদ্ঘাটন উদ্দেশ্য তদ্দ্বারা রুদ্ধ বিদ্বান অদ্ভুত উদ্ভ্রান্ত ছদ্ম বাদ্য রুদ্র দারিদ্র্য ধ্বনি আরাধ্য ধ্রুব', xpReward: 30 },
    { courseId: unit4.id, slug: 'u4-na', title: 'ন-এর যুক্তবর্ণ', titleBn: '৯. ন-এর যুক্তবর্ণ (ন্ট, ন্ড, ন্ত, ন্দ, ন্ধ, ন্ন)', difficulty: 'ADVANCED', typingMode: 'BIJOY', order: 9, content: 'প্যান্ট কন্ট্রোল লন্ঠন গন্ডার জীবন্ত সান্ত্বনা অন্ত্য মন্ত্র স্বাতন্ত্র্য গ্রন্থ ছন্দ অনিন্দ্য দ্বন্দ্ব কেন্দ্র অন্ধ বিন্ধ্য নবান্ন চিন্ময় ধন্য', xpReward: 30 },
    { courseId: unit4.id, slug: 'u4-pa-ba-bha', title: 'প, ফ, ব ও ভ-এর যুক্তবর্ণ', titleBn: '১০. প, ফ, ব ও ভ-এর যুক্তবর্ণ (প্ত, প্র, ব্ধ, ভ্য)', difficulty: 'ADVANCED', typingMode: 'BIJOY', order: 10, content: 'ক্যাপ্টেন সুপ্ত স্বপ্ন ধাপ্পা প্রাপ্য ক্ষিপ্র প্র্যাকটিস আপ্লুত লিপ্সা ফ্রিজ ফ্লেভার ন্যুব্জ জব্দ লব্ধ ডাব্বা দাতব্য ব্রাহ্মণ ব্লাউজ সভ্য শুভ্র', xpReward: 30 },
    { courseId: unit4.id, slug: 'u4-ma-ja', title: 'ম ও য-এর যুক্তবর্ণ', titleBn: '১১. ম ও য-এর যুক্তবর্ণ (ম্প, ম্ব, ম্ভ, ম্ম, য্য)', difficulty: 'ADVANCED', typingMode: 'BIJOY', order: 11, content: 'নিম্ন কম্প সম্প্রতি লম্ফ প্রতিবিম্ব মেম্ব্রেন দম্ভ সম্ভ্রম সম্মান গ্রাম্য নম্র অম্ল ন্যায্য', xpReward: 25 },
    { courseId: unit4.id, slug: 'u4-reph', title: 'র-এর যুক্তবর্ণ (রেফ)', titleBn: '১২. র-এর যুক্তবর্ণ / রেফ (র্ক, র্গ, র্ণ, র্ত, র্ম, র্শ)', difficulty: 'ADVANCED', typingMode: 'BIJOY', order: 12, content: 'তর্ক অতর্ক্য দুর্গ দীর্ঘ অর্চনা মূর্ছনা অর্জন নির্ঝর শার্ট অর্ডার বর্ণ ক্ষুধার্ত কর্ত্রী অর্থ নির্দয় আর্দ্র ঊর্ধ্ব দুর্নাম দর্প গর্ভ ধর্ম আর্য দুর্লভ স্পর্শ পার্শ্ব ঘর্ষণ নার্স', xpReward: 35 },
    { courseId: unit4.id, slug: 'u4-la-sha', title: 'ল ও শ-এর যুক্তবর্ণ', titleBn: '১৩. ল ও শ-এর যুক্তবর্ণ (ল্ক, ল্ট, ল্প, শ্চ, শ্ব, শ্র)', difficulty: 'ADVANCED', typingMode: 'BIJOY', order: 13, content: 'শুল্ক বল্গা উল্টো ফিল্ডিং বিকল্প গল্ফ বাল্ব প্রগল্ভ গুল্ম তারল্য উল্লাস পুনশ্চ শিরশ্ছেদ প্রশ্ন বিশ্ব জীবাশ্ম অবশ্য মিশ্র অশ্লীল', xpReward: 30 },
    { courseId: unit4.id, slug: 'u4-ssa-sa-ha', title: 'ষ, স ও হ-এর যুক্তবর্ণ', titleBn: '১৪. ষ, স ও হ-এর যুক্তবর্ণ (ষ্ট, ষ্ণ, স্ত, স্থ, হ্ন, হ্ম)', difficulty: 'ADVANCED', typingMode: 'BIJOY', order: 14, content: 'শুষ্ক নিষ্ক্রিয় কষ্ট বৈশিষ্ট্য রাষ্ট্র শ্রেষ্ঠ কৃষ্ণ নিষ্পাপ নিষ্ফল উষ্ম শিষ্য স্খলন স্টেশন স্ট্রাইক ব্যস্ত স্ত্রী স্বাস্থ্য স্নান স্প্রিং স্বর স্মরণ শস্য স্লোগান অপরাহ্ণ চিহ্ন আহ্বান ব্রাহ্মণ বাহ্য হ্রদ আহ্লাদ', xpReward: 35 },
  ];

  // English Track Units (4 Structured Units)
  const enUnit1 = await prisma.course.upsert({
    where: { slug: 'en-unit-homerow' },
    update: { language: 'en', order: 10 },
    create: {
      title: 'English Home Row (ASDF JKL;)',
      titleBn: 'Home Row (A S D F J K L ;)',
      slug: 'en-unit-homerow',
      description: 'Master the English Home Row keys and finger placement',
      language: 'en',
      difficulty: 'BEGINNER', isPublished: true, order: 10,
    },
  });

  const enUnit2 = await prisma.course.upsert({
    where: { slug: 'en-unit-topbottom' },
    update: { language: 'en', order: 11 },
    create: {
      title: 'Top & Bottom Rows (QWERTY / ZXCV)',
      titleBn: 'Top & Bottom Rows',
      slug: 'en-unit-topbottom',
      description: 'Learn all remaining English alphabet keys',
      language: 'en',
      difficulty: 'BEGINNER', isPublished: true, order: 11,
    },
  });

  const enUnit3 = await prisma.course.upsert({
    where: { slug: 'en-unit-words' },
    update: { language: 'en', order: 12 },
    create: {
      title: 'English Words & Capitalization',
      titleBn: 'Words & Shift Capitals',
      slug: 'en-unit-words',
      description: 'Common English words, Shift capitals and punctuation',
      language: 'en',
      difficulty: 'INTERMEDIATE', isPublished: true, order: 12,
    },
  });

  const enUnit4 = await prisma.course.upsert({
    where: { slug: 'en-unit-govt' },
    update: { language: 'en', order: 13 },
    create: {
      title: 'Govt Job & Office Paragraphs',
      titleBn: 'Official & Govt Job Passages',
      slug: 'en-unit-govt',
      description: 'Full English paragraphs for official and BD Govt Job exams',
      language: 'en',
      difficulty: 'ADVANCED', isPublished: true, order: 13,
    },
  });

  const enLessonDefs = [
    { courseId: enUnit1.id, slug: 'en-u1-j-f-space', title: 'J, F, and Space', titleBn: 'J, F, and Space', difficulty: 'BEGINNER', typingMode: 'ENGLISH', order: 1, content: 'j j j f f f j f j f j f', xpReward: 10 },
    { courseId: enUnit1.id, slug: 'en-u1-u-r-k', title: 'D, K, S, L Keys', titleBn: 'D, K, S, L & A, ; Keys', difficulty: 'BEGINNER', typingMode: 'ENGLISH', order: 2, content: 'a s d f j k l ; a s d f j k l ;', xpReward: 15 },
    { courseId: enUnit1.id, slug: 'en-u1-g-h-words', title: 'G, H & Home Row Words', titleBn: 'G, H & Home Row Words', difficulty: 'BEGINNER', typingMode: 'ENGLISH', order: 3, content: 'sad lad dad fall hall glad ask flask glass', xpReward: 15 },

    { courseId: enUnit2.id, slug: 'en-u2-top-row', title: 'Top Row (Q W E R T Y U I O P)', titleBn: 'Top Row (Q - P)', difficulty: 'BEGINNER', typingMode: 'ENGLISH', order: 1, content: 'q w e r t y u i o p quit type write power', xpReward: 15 },
    { courseId: enUnit2.id, slug: 'en-u2-bottom-row', title: 'Bottom Row (Z X C V B N M)', titleBn: 'Bottom Row (Z - M)', difficulty: 'BEGINNER', typingMode: 'ENGLISH', order: 2, content: 'z x c v b n m zero exam cave bank move', xpReward: 15 },
    { courseId: enUnit2.id, slug: 'en-u2-numbers', title: 'Numbers & Punctuation', titleBn: 'Numbers (0-9) & Symbols', difficulty: 'BEGINNER', typingMode: 'ENGLISH', order: 3, content: '1971 1952 2026 100% office, report. question?', xpReward: 20 },

    { courseId: enUnit3.id, slug: 'en-u3-capitals', title: 'Shift & Capital Letters', titleBn: 'Shift & Capital Letters', difficulty: 'INTERMEDIATE', typingMode: 'ENGLISH', order: 1, content: 'Dhaka Bangladesh Ministry Office Computer Operator', xpReward: 20 },
    { courseId: enUnit3.id, slug: 'en-u3-common-words', title: 'High-Frequency Words', titleBn: 'High-Frequency English Words', difficulty: 'INTERMEDIATE', typingMode: 'ENGLISH', order: 2, content: 'public service commission government digital record letter report', xpReward: 25 },

    { courseId: enUnit4.id, slug: 'en-u4-office-para', title: 'Office Administration', titleBn: 'Office Administration Passage', difficulty: 'ADVANCED', typingMode: 'ENGLISH', order: 1, content: 'Accurate and fast English typing is essential for modern office administration and digital governance.', xpReward: 30 },
    { courseId: enUnit4.id, slug: 'en-u4-bd-dev', title: 'Bangladesh Development', titleBn: 'Bangladesh Development Passage', difficulty: 'ADVANCED', typingMode: 'ENGLISH', order: 2, content: 'Bangladesh has achieved remarkable progress in education, technology, and infrastructure development.', xpReward: 30 },
  ];

  const allLessons = [...lessonDefs, ...enLessonDefs];

  for (const l of allLessons) {
    await prisma.lesson.upsert({
      where: { slug: l.slug },
      update: { courseId: l.courseId, content: l.content, titleBn: l.titleBn, typingMode: l.typingMode, order: l.order, difficulty: l.difficulty },
      create: { ...l, isPublished: true },
    });
  }
  console.log('✓ Courses and lessons created');

  // Typing passages
  const passageDefs = [
    { title: 'আমার সোনার বাংলা', content: 'আমার সোনার বাংলা আমি তোমায় ভালোবাসি। চিরদিন তোমার আকাশ তোমার বাতাস আমার প্রাণে বাজায় বাঁশি।', difficulty: 'BEGINNER', typingMode: 'AVRO', wordCount: 18 },
    { title: 'বাংলাদেশের প্রকৃতি', content: 'বাংলাদেশ একটি সুন্দর দেশ। এই দেশে অনেক নদ-নদী আছে। বর্ষাকালে সারা দেশ সবুজ হয়ে ওঠে।', difficulty: 'BEGINNER', typingMode: 'AVRO', wordCount: 20 },
    { title: 'ডিজিটাল বাংলাদেশ', content: 'ডিজিটাল বাংলাদেশ গড়ার স্বপ্ন এখন বাস্তবে রূপ নিচ্ছে। তথ্যপ্রযুক্তির মাধ্যমে আমরা দেশের সকল মানুষের কাছে সেবা পৌঁছে দিতে পারছি।', difficulty: 'INTERMEDIATE', typingMode: 'AVRO', wordCount: 25 },
  ];

  for (const p of passageDefs) {
    await prisma.typingPassage.create({ data: { ...p, isActive: true } }).catch(() => {});
  }

  // Achievements
  const achievementDefs = [
    { title: 'First Steps', titleBn: 'প্রথম পদক্ষেপ', icon: '👶', xpReward: 10, condition: '{"type":"lesson_complete","count":1}' },
    { title: '30 WPM', titleBn: '৩০ WPM', icon: '⚡', xpReward: 50, condition: '{"type":"wpm","threshold":30}' },
    { title: '50 WPM', titleBn: '৫০ WPM', icon: '🚀', xpReward: 100, condition: '{"type":"wpm","threshold":50}' },
    { title: '7 Day Streak', titleBn: '৭ দিনের ধারা', icon: '🔥', xpReward: 75, condition: '{"type":"streak","days":7}' },
    { title: 'Accuracy Master', titleBn: 'নির্ভুল টাইপার', icon: '🎯', xpReward: 60, condition: '{"type":"accuracy","threshold":95}' },
    { title: 'Course Complete', titleBn: 'কোর্স সম্পন্ন', icon: '🎓', xpReward: 200, condition: '{"type":"course_complete","count":1}' },
  ];

  for (const a of achievementDefs) {
    await prisma.achievement.create({ data: a }).catch(() => {});
  }

  // System settings
  for (const s of [
    { key: 'site_name', value: 'বাংলা টাইপিং', group: 'general' },
    { key: 'min_accuracy_pass', value: '70', group: 'typing' },
    { key: 'certificate_enabled', value: 'true', group: 'features' },
  ]) {
    await prisma.systemSetting.upsert({ where: { key: s.key }, update: {}, create: s });
  }

  console.log('\n✅ Seeding complete!');
  console.log('Super Admin:  admin@banglatyping.com / admin123');
  console.log('Institution:  institution@banglatyping.com / admin123');
  console.log('Teacher:      teacher@banglatyping.com / teacher123');
  console.log('Student:      student@banglatyping.com / student123');
}

main().catch(console.error).finally(() => prisma.$disconnect());
