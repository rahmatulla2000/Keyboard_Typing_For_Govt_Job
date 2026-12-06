import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'বাংলা টাইপিং | Bangla Typing - Learn Bengali Typing Online',
  description: 'বাংলাদেশের সর্বোত্তম বাংলা টাইপিং শেখার প্ল্যাটফর্ম। Avro এবং Bijoy উভয় পদ্ধতিতে বাংলা টাইপিং শিখুন।',
  keywords: 'bangla typing, বাংলা টাইপিং, avro, bijoy, বাংলাদেশ, typing practice',
  authors: [{ name: 'Bangla Typing Platform' }],
  openGraph: {
    title: 'বাংলা টাইপিং - Bangla Typing',
    description: 'বাংলাদেশের সর্বোত্তম বাংলা টাইপিং শেখার প্ল্যাটফর্ম',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <head>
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
