'use client';
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuthStore } from '@/store/auth-store';
import { useTrackStore } from '@/store/track-store';
import { generateCertificatePdf } from '@/lib/certificates/certificate-pdf';
import { Award, Download, Search, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface Cert {
  id: string;
  title: string;
  recipientName?: string | null;
  type: string;
  mode?: string | null;
  durationMinutes?: number | null;
  wpm: number | null;
  accuracy: number | null;
  uniqueCode: string;
  issuedAt: string;
  user?: { name: string; email: string } | null;
}

export default function CertificatesPage() {
  const { user, token } = useAuthStore();
  const { track } = useTrackStore();
  const isEn = track === 'EN';
  const [certs, setCerts] = useState<Cert[]>([]);
  const [verifyCode, setVerifyCode] = useState('');
  const [verifiedCert, setVerifiedCert] = useState<Cert | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let deviceId = '';
    try {
      deviceId = localStorage.getItem('bt_device_id') ?? '';
    } catch {
      deviceId = '';
    }
    if (!token && !deviceId) return;
    fetch('/api/certificates', {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(deviceId ? { 'x-device-id': deviceId } : {}),
      },
    })
      .then(r => r.json())
      .then(json => {
        if (json.success) setCerts(json.data);
      })
      .catch(() => {});
  }, [token]);

  const downloadPdf = (cert: Cert) => {
    generateCertificatePdf({
      recipientName: cert.recipientName || cert.user?.name || user?.name || 'Typing Candidate',
      testTitle: cert.title,
      mode: cert.mode === 'ENGLISH' ? 'ENGLISH' : cert.mode === 'AVRO' ? 'AVRO' : 'BIJOY',
      wpm: Math.round(cert.wpm ?? 0),
      accuracy: cert.accuracy ?? 0,
      durationMinutes: cert.durationMinutes ?? 1,
      certificateCode: cert.uniqueCode,
      issuedDate: new Date(cert.issuedAt),
    });
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyCode.trim()) return;
    setNotFound(false);
    const res = await fetch(`/api/certificates?code=${encodeURIComponent(verifyCode.trim())}`);
    const json = await res.json();
    if (json.success) {
      setVerifiedCert(json.data);
      setNotFound(false);
      toast.success(isEn ? 'Certificate verified!' : 'à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦¯à¦¾à¦šà¦¾à¦‡ à¦¸à¦«à¦²!');
    } else {
      setVerifiedCert(null);
      setNotFound(true);
      toast.error(isEn ? 'Certificate not found' : 'à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦ªà¦¾à¦“à¦¯à¦¼à¦¾ à¦¯à¦¾à¦¯à¦¼à¦¨à¦¿');
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-bangla">
            {isEn ? 'Certificates & Verification' : 'à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦“ à¦¯à¦¾à¦šà¦¾à¦‡à¦•à¦°à¦£'}
          </h1>
          <p className="text-gray-500 text-sm font-bangla mt-1">
            {isEn
              ? 'Verify any certificate code from the database or download your PDF certificates'
              : 'à¦¡à¦¾à¦Ÿà¦¾à¦¬à§‡à¦¸ à¦¥à§‡à¦•à§‡ à¦†à¦ªà¦¨à¦¾à¦° à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦•à§‹à¦¡ à¦¯à¦¾à¦šà¦¾à¦‡ à¦¬à¦¾ PDF à¦¡à¦¾à¦‰à¦¨à¦²à§‹à¦¡ à¦•à¦°à§à¦¨'}
          </p>
        </div>

        {/* Verification Box */}
        <form onSubmit={handleVerify} className="stat-card flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-60">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={verifyCode}
              onChange={e => setVerifyCode(e.target.value)}
              placeholder={isEn ? 'Enter certificate code (e.g. BT-...)' : 'à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦•à§‹à¦¡ à¦²à¦¿à¦–à§à¦¨ (à¦¯à§‡à¦®à¦¨: BT-...)'}
              className="input-field pl-10 font-mono"
            />
          </div>
          <button type="submit" className="btn-primary font-bangla">{isEn ? 'Verify' : 'à¦¯à¦¾à¦šà¦¾à¦‡ à¦•à¦°à§à¦¨'}</button>
        </form>

        {verifiedCert && (
          <div className="p-5 rounded-2xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <CheckCircle size={28} className="text-green-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold text-green-800 dark:text-green-300 font-bangla">
                  {isEn ? 'âœ“ Valid Certificate (Verified in Database)' : 'âœ“ à¦¬à§ˆà¦§ à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ (Verified in Database)'}
                </div>
                <div className="text-sm font-semibold text-gray-900 dark:text-white">
                  {verifiedCert.recipientName || verifiedCert.user?.name} â€” {verifiedCert.title}
                </div>
                <div className="text-xs text-green-700 dark:text-green-400 flex flex-wrap gap-3">
                  <span className="font-mono">ID: {verifiedCert.uniqueCode}</span>
                  {verifiedCert.wpm != null && <span>Speed: {verifiedCert.wpm} WPM</span>}
                  {verifiedCert.accuracy != null && <span>Accuracy: {verifiedCert.accuracy}%</span>}
                  {verifiedCert.mode && <span>Mode: {verifiedCert.mode}</span>}
                  <span>Issued: {new Date(verifiedCert.issuedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <button onClick={() => downloadPdf(verifiedCert)} className="btn-secondary text-xs py-2 px-3 flex items-center gap-1">
              <Download size={14} /> PDF
            </button>
          </div>
        )}

        {notFound && (
          <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 flex items-center gap-3 text-red-700 dark:text-red-300 font-bangla text-sm">
            <XCircle size={20} /> {isEn ? 'No certificate found in the database for this code.' : 'à¦à¦‡ à¦•à§‹à¦¡à§‡à¦° à¦•à§‹à¦¨à§‹ à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦¡à¦¾à¦Ÿà¦¾à¦¬à§‡à¦¸à§‡ à¦ªà¦¾à¦“à¦¯à¦¼à¦¾ à¦¯à¦¾à¦¯à¦¼à¦¨à¦¿à¥¤'}
          </div>
        )}

        {/* User Certificates */}
        <div className="grid md:grid-cols-2 gap-4">
          {certs.length === 0 ? (
            <div className="stat-card md:col-span-2 text-center py-12 text-gray-500 font-bangla">
              {isEn
                ? 'No certificates earned yet. Complete a Typing Test with 20+ WPM!'
                : 'à¦à¦–à¦¨à§‹ à¦•à§‹à¦¨à§‹ à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦…à¦°à§à¦œà¦¿à¦¤ à¦¹à¦¯à¦¼à¦¨à¦¿à¥¤ à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦Ÿà§‡à¦¸à§à¦Ÿà§‡ à§¨à§¦+ WPM à¦…à¦°à§à¦œà¦¨ à¦•à¦°à§‡ à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦ªà¦¾à¦¨!'}
            </div>
          ) : certs.map(cert => (
            <div key={cert.id} className="stat-card flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center text-amber-600">
                  <Award size={22} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white font-bangla">{cert.title}</h3>
                  <div className="text-xs text-gray-400 font-mono mt-1">{cert.uniqueCode}</div>
                  {cert.wpm != null && (
                    <div className="text-xs text-indigo-600 font-semibold mt-1">
                      {cert.wpm} WPM Â· {cert.accuracy}% {isEn ? 'Accuracy' : 'à¦¨à¦¿à¦°à§à¦­à§à¦²à¦¤à¦¾'}
                    </div>
                  )}
                </div>
              </div>
              <button onClick={() => downloadPdf(cert)} className="btn-secondary text-xs py-2 px-3 flex items-center gap-1">
                <Download size={14} /> PDF
              </button>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
