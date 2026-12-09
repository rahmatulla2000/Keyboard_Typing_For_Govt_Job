'use client';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { useTrackStore } from '@/store/track-store';
import { UserCheck, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

const DEVICE_ID_KEY = 'bt_device_id';
const USERNAME_KEY = 'bt_username';

function ensureDeviceId(): string {
  if (typeof window === 'undefined') return '';
  try {
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id = 'dev-' + (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));
      localStorage.setItem(DEVICE_ID_KEY, id);
    }
    document.cookie = `${DEVICE_ID_KEY}=${id}; path=/; max-age=31536000; SameSite=Lax`;
    return id;
  } catch {
    return '';
  }
}

export default function UsernameGate({ children }: { children: React.ReactNode }) {
  const { token } = useAuthStore();
  const { track } = useTrackStore();
  const isEn = track === 'EN';
  const [checking, setChecking] = useState(true);
  const [hasUsername, setHasUsername] = useState(false);
  const [usernameInput, setUsernameInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const deviceId = ensureDeviceId();
    fetch('/api/user/username', {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(deviceId ? { 'x-device-id': deviceId } : {}),
      },
    })
      .then(r => r.json())
      .then(json => {
        if (json.success && json.data?.username) {
          setHasUsername(true);
          try {
            localStorage.setItem(USERNAME_KEY, json.data.username);
          } catch {
            // ignore
          }
          window.dispatchEvent(new Event('bt-xp-updated'));
        } else {
          setHasUsername(false);
        }
      })
      .catch(() => {
        // Fallback to localStorage if offline
        try {
          if (localStorage.getItem(USERNAME_KEY)) setHasUsername(true);
        } catch {
          // ignore
        }
      })
      .finally(() => setChecking(false));
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const clean = usernameInput.trim().toLowerCase();
    if (!/^[a-z0-9]{3,24}$/.test(clean) || !/[a-z]/.test(clean)) {
      setErrorMsg(
        isEn
          ? 'Username must be 3–24 characters using English letters and numbers only (at least 1 letter)'
          : 'ইউজারনেম ৩–২৪ অক্ষরের হতে হবে (শুধু ইংরেজি অক্ষর a-z এবং সংখ্যা 0-9)'
      );
      return;
    }

    setSubmitting(true);
    try {
      const deviceId = ensureDeviceId();
      const res = await fetch('/api/user/username', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(deviceId ? { 'x-device-id': deviceId } : {}),
        },
        body: JSON.stringify({
          username: clean,
          name: nameInput.trim() || clean,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        setErrorMsg(json.error || (isEn ? 'This username is not available' : 'ইউজারনেমটি ব্যবহার করা যাচ্ছে না'));
        return;
      }

      try {
        localStorage.setItem(USERNAME_KEY, json.data.username);
      } catch {
        // ignore
      }
      setHasUsername(true);
      window.dispatchEvent(new Event('bt-xp-updated'));
      toast.success(isEn ? `Welcome @${json.data.username}! Start typing now.` : `স্বাগতম @${json.data.username}! এখন টাইপিং শুরু করুন।`);
    } catch {
      setErrorMsg(isEn ? 'Failed to connect to server' : 'সার্ভারে সংযোগ করতে সমস্যা হয়েছে');
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div className="p-12 text-center text-gray-500 font-bangla">
        {isEn ? 'Verifying account info...' : 'অ্যাকাউন্ট তথ্য যাচাই হচ্ছে...'}
      </div>
    );
  }

  if (!hasUsername) {
    return (
      <div className="p-6 max-w-lg mx-auto my-8">
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 border-2 border-indigo-200 dark:border-indigo-800 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 bg-indigo-100 dark:bg-indigo-900/40 rounded-2xl flex items-center justify-center mx-auto text-indigo-600">
              <UserCheck size={28} />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white font-bangla">
              {isEn ? 'Enter a Unique Username to Start Typing' : 'টাইপিং শুরু করতে ইউনিক ইউজারনেম দিন'}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-bangla">
              {isEn
                ? 'A username is required before typing. All your XP, streaks, and progress will be saved under this username.'
                : 'ইউজারনেম না দিলে টাইপিং করা যাবে না। আপনার সকল XP, স্ট্রিক ও প্রোগ্রেস এই ইউজারনেমে সংরক্ষিত থাকবে।'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 font-bangla">
                {isEn ? 'Unique Username (Required) *' : 'ইউনিক ইউজারনেম (অবশ্যই দিতে হবে) *'}
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-mono text-sm">@</span>
                <input
                  type="text"
                  value={usernameInput}
                  onChange={e => setUsernameInput(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ''))}
                  placeholder="example: rahim2026"
                  className="input-field pl-8 font-mono"
                  minLength={3}
                  maxLength={24}
                  required
                  autoFocus
                />
              </div>
              <p className="text-[11px] text-gray-400 mt-1 font-bangla">
                {isEn
                  ? 'Only lowercase English letters (a-z) and numbers (0-9)'
                  : 'শুধু ইংরেজি অক্ষর (a-z) এবং সংখ্যা (0-9)'}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 font-bangla">
                {isEn ? 'Your Full Name (Optional, for Certificates)' : 'আপনার নাম (ঐচ্ছিক)'}
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={e => setNameInput(e.target.value)}
                placeholder={isEn ? 'e.g. Rahim Uddin' : 'যেমন: রহিম উদ্দিন'}
                className="input-field font-bangla"
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-xs text-red-600 dark:text-red-300 font-bangla">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-3 text-base font-bangla flex items-center justify-center gap-2"
            >
              <Sparkles size={18} />
              {submitting
                ? (isEn ? 'Verifying...' : 'যাচাই হচ্ছে...')
                : (isEn ? 'Save Username & Start Typing' : 'ইউজারনেম সেভ করে টাইপিং শুরু করুন')}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
