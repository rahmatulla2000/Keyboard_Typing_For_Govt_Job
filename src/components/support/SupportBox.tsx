'use client';
import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { useTrackStore } from '@/store/track-store';
import { MessageSquare, Send, X, CheckCircle2, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

interface SupportMsg {
  id: string;
  subject: string;
  message: string;
  status: string;
  adminReply: string | null;
  repliedAt: string | null;
  createdAt: string;
}

export default function SupportBox() {
  const { user, token } = useAuthStore();
  const { track } = useTrackStore();
  const isEn = track === 'EN';

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<SupportMsg[]>([]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(false);

  const getHeaders = () => {
    let deviceId = '';
    try {
      deviceId = localStorage.getItem('bt_device_id') ?? '';
    } catch {
      deviceId = '';
    }
    return {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(deviceId ? { 'x-device-id': deviceId } : {}),
    };
  };

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/support', { headers: getHeaders() });
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setMessages(json.data);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (open) loadMessages();
  }, [open, loadMessages]);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener('bt-open-support-box', onOpen);
    return () => window.removeEventListener('bt-open-support-box', onOpen);
  }, []);

  if (user?.role === 'SUPER_ADMIN') return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    setSending(true);
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getHeaders() },
        body: JSON.stringify({ subject: subject.trim(), message: message.trim() }),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.error || (isEn ? 'Failed to send' : 'পাঠানো যায়নি'));
        return;
      }
      toast.success(isEn ? 'Message sent to Admin!' : 'অ্যাডমিনের কাছে বার্তা পাঠানো হয়েছে!');
      setSubject('');
      setMessage('');
      await loadMessages();
    } catch {
      toast.error(isEn ? 'Server error' : 'সার্ভারে সমস্যা হয়েছে');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Floating Support Button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl font-semibold text-sm transition-transform hover:scale-105 font-bangla"
        title={isEn ? 'Contact Admin / Support' : 'অ্যাডমিনের সাথে যোগাযোগ (Support)'}
      >
        <MessageSquare size={18} />
        <span>{isEn ? 'Support' : 'সাপোর্ট'}</span>
      </button>

      {/* Support Box Modal */}
      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-lg border border-gray-200 dark:border-gray-700 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            {/* Header */}
            <div className="bg-indigo-600 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MessageSquare size={20} />
                <div>
                  <h3 className="font-bold text-base font-bangla">
                    {isEn ? 'Support · Contact Admin' : 'সাপোর্ট বক্স · অ্যাডমিনের সাথে যোগাযোগ'}
                  </h3>
                  <p className="text-[11px] text-indigo-100 font-bangla">
                    {isEn ? 'Send any question, bug report, or feedback' : 'যেকোনো সমস্যা, প্রশ্ন বা মতামত অ্যাডমিনকে জানান'}
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-white/15">
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 overflow-y-auto space-y-5 flex-1">
              {/* Send New Message Form */}
              <form onSubmit={handleSend} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1 font-bangla">
                    {isEn ? 'Subject *' : 'বিষয় (Subject) *'}
                  </label>
                  <input
                    value={subject}
                    onChange={e => setSubject(e.target.value)}
                    placeholder={isEn ? 'e.g. Certificate or Lesson question' : 'যেমন: সার্টিফিকেট বা লেসন সংক্রান্ত প্রশ্ন'}
                    className="input-field text-sm font-bangla"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1 font-bangla">
                    {isEn ? 'Message *' : 'বিস্তারিত বার্তা *'}
                  </label>
                  <textarea
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    rows={3}
                    placeholder={isEn ? 'Write your message to Admin...' : 'আপনার সমস্যা বা প্রশ্ন বিস্তারিত লিখুন...'}
                    className="input-field text-sm font-bangla"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="btn-primary w-full py-2.5 text-sm flex items-center justify-center gap-2 font-bangla"
                >
                  <Send size={15} />
                  {sending
                    ? (isEn ? 'Sending...' : 'পাঠানো হচ্ছে...')
                    : (isEn ? 'Send to Admin' : 'অ্যাডমিনকে পাঠান')}
                </button>
              </form>

              {/* Previous Messages & Admin Replies */}
              <div className="pt-3 border-t border-gray-100 dark:border-gray-800 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-gray-400 font-bangla">
                  {isEn ? 'Your Messages & Replies' : 'আপনার পাঠানো বার্তা ও উত্তর'}
                </div>

                {loading ? (
                  <div className="text-xs text-gray-400 text-center py-4 font-bangla">
                    {isEn ? 'Loading...' : 'লোড হচ্ছে...'}
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-xs text-gray-400 text-center py-4 font-bangla">
                    {isEn ? 'No messages sent yet.' : 'এখনো কোনো বার্তা পাঠানো হয়নি।'}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {messages.map(m => (
                      <div key={m.id} className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-xs text-gray-900 dark:text-white font-bangla">{m.subject}</span>
                          <span
                            className={clsx(
                              'px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1',
                              m.status === 'REPLIED'
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                                : m.status === 'CLOSED'
                                  ? 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
                                  : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                            )}
                          >
                            {m.status === 'REPLIED' ? <CheckCircle2 size={10} /> : <Clock size={10} />}
                            {m.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 dark:text-gray-300 font-bangla">{m.message}</p>

                        {m.adminReply && (
                          <div className="p-2.5 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800 text-xs space-y-0.5">
                            <div className="font-bold text-indigo-700 dark:text-indigo-300 font-bangla">
                              {isEn ? 'Admin Reply:' : 'অ্যাডমিনের উত্তর:'}
                            </div>
                            <div className="text-gray-700 dark:text-gray-200 font-bangla">{m.adminReply}</div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
