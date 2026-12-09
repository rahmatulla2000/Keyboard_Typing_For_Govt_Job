import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'Typing Bangla and English | বাংলা ও ইংরেজি টাইপিং প্ল্যাটফর্ম',
  description: 'Avro, Bijoy এবং English QWERTY পদ্ধতিতে বাংলা ও ইংরেজি টাইপিং শেখার ও সরকারি চাকরির পরীক্ষার প্রস্তুতির পূর্ণাঙ্গ প্ল্যাটফর্ম।',
  keywords: 'typing bangla and english, bangla typing, english typing, বাংলা টাইপিং, avro, bijoy, typing practice',
  authors: [{ name: 'Typing Bangla and English' }],
  openGraph: {
    title: 'Typing Bangla and English',
    description: 'বাংলা ও ইংরেজি টাইপিং শেখার ও সরকারি চাকরির পরীক্ষার পূর্ণাঙ্গ প্ল্যাটফর্ম',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('bt_theme')==='dark')document.documentElement.classList.add('dark')}catch{}`,
          }}
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@300;400;500;600;700&family=Noto+Sans+Bengali:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: { fontFamily: "'Hind Siliguri', 'Inter', sans-serif" },
          }}
        />
      </body>
    </html>
  );
}
