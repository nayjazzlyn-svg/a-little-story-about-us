import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  CheckCircle2,
  Clock,
  Eye,
  Lock,
  LogIn,
  LogOut,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { auth, googleProvider } from '../firebase';
import {
  deleteResponseForAdmin,
  fetchResponsesForAdmin,
  markResponseReadForAdmin,
} from '../services/responseService';
import type { LetterResponseRecord } from '../types/story';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  onLogout: () => void;
}

function formatDateTime(date: Date | null): string {
  if (!date) return 'Menunggu waktu server';
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function AdminDashboard({ user, authReady, onLogout }: AdminDashboardProps) {
  const [responses, setResponses] = useState<LetterResponseRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [togglingReadId, setTogglingReadId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadResponses = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setErrorMsg(null);
    setAccessDenied(false);
    try {
      const items = await fetchResponsesForAdmin();
      setResponses(items);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes('Missing or insufficient permissions') || message.includes('permission')) {
        setAccessDenied(true);
      } else {
        setErrorMsg('Gagal memuat jawaban sekarang. Coba muat ulang sebentar lagi.');
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authReady && user) {
      void loadResponses();
    } else if (authReady && !user) {
      setResponses([]);
      setAccessDenied(false);
    }
  }, [authReady, user, loadResponses]);

  const handleSignIn = async () => {
    setAuthBusy(true);
    setErrorMsg(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Sign-in failed:', err);
      setErrorMsg('Login dibatalkan atau terblokir. Izinkan popup lalu coba lagi ya.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSwitchAccount = async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
      setResponses([]);
      setAccessDenied(false);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleToggleRead = async (item: LetterResponseRecord) => {
    const nextRead = !item.isRead;
    setTogglingReadId(item.responseId);
    setErrorMsg(null);
    try {
      await markResponseReadForAdmin(item.responseId, nextRead);
      setResponses((prev) =>
        prev.map((entry) =>
          entry.responseId === item.responseId ? { ...entry, isRead: nextRead } : entry,
        ),
      );
    } catch (err) {
      console.error('Failed to update read status:', err);
      setErrorMsg('Gagal memperbarui status baca jawaban.');
    } finally {
      setTogglingReadId(null);
    }
  };

  const handleConfirmDelete = async (responseId: string) => {
    setDeletingId(responseId);
    try {
      await deleteResponseForAdmin(responseId);
      setResponses((prev) => prev.filter((item) => item.responseId !== responseId));
      setConfirmDeleteId(null);
    } catch (err) {
      console.error('Delete failed:', err);
      setErrorMsg('Gagal menghapus catatan tersebut.');
    } finally {
      setDeletingId(null);
    }
  };

  const latest = responses[0] ?? null;

  return (
    <section className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header Dashboard */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#C9BCE8]/15 pb-5">
        <div className="space-y-1.5">
          <p className="text-xs tracking-widest uppercase text-[#D99BB7]">
            Berangkas Rahasia Al
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#FFF9FC]">
            Your Little Answers
          </h2>
          <p className="text-sm text-[#C9BCE8]">
            Semua hal yang ingin Aca sampaikan kepada Al.
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#1B2742] border border-[#C9BCE8]/25 text-xs sm:text-sm text-[#FFF9FC] hover:border-[#F2B8CF]/50 transition-colors cursor-pointer whitespace-nowrap"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar</span>
        </button>
      </div>

      {/* Gerbang Autentikasi Firebase untuk membaca Firestore secara sah */}
      {!authReady ? (
        <div className="rounded-2xl bg-[#1B2742]/80 border border-[#C9BCE8]/20 p-10 text-center text-sm text-[#C9BCE8]">
          Memeriksa sesi Firebase...
        </div>
      ) : !user ? (
        <div className="max-w-md mx-auto rounded-2xl bg-[#1B2742]/85 border border-[#F2B8CF]/25 p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-[#F2B8CF]/15 border border-[#F2B8CF]/30 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5 text-[#F2B8CF]" />
          </div>
          <div className="space-y-2">
            <h3 className="font-serif text-2xl text-[#FFF9FC]">Verifikasi Akun Al</h3>
            <p className="text-sm text-[#C9BCE8] leading-relaxed">
              Masuk dengan akun Google resmi kamu untuk membuka jawaban Aca dari Cloud Firestore dengan aman.
            </p>
          </div>
          {errorMsg && (
            <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-300/25 rounded-lg px-3 py-2">
              {errorMsg}
            </p>
          )}
          <button
            type="button"
            onClick={handleSignIn}
            disabled={authBusy}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 rounded-xl bg-[#F2B8CF] text-[#10182C] font-semibold text-sm hover:bg-[#FFF9FC] transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>{authBusy ? 'Sedang masuk...' : 'Masuk dengan Google'}</span>
          </button>
        </div>
      ) : accessDenied ? (
        <div className="max-w-md mx-auto rounded-2xl bg-[#1B2742]/85 border border-rose-300/30 p-8 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-rose-300 mx-auto" />
          <h3 className="font-serif text-2xl text-[#FFF9FC]">Akses Dibatasi</h3>
          <p className="text-sm text-[#C9BCE8] leading-relaxed">
            Akun ({user.email}) tidak memiliki izin untuk membuka berangkas jawaban Al.
          </p>
          <button
            type="button"
            onClick={handleSwitchAccount}
            disabled={authBusy}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#10182C] border border-[#C9BCE8]/25 text-sm text-[#FFF9FC] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Ganti Akun</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Ringkasan Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#1B2742]/80 border border-[#C9BCE8]/20 p-5 space-y-1.5">
              <p className="text-xs text-[#C9BCE8]/75">Status Jawaban</p>
              <p className="text-base sm:text-lg font-semibold text-[#FFF9FC] flex items-center gap-2">
                {latest ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#F2B8CF] shrink-0" />
                    <span>Aca sudah mengirim jawaban.</span>
                  </>
                ) : (
                  <>
                    <Clock className="w-4 h-4 text-[#C9BCE8] shrink-0" />
                    <span>Belum ada jawaban.</span>
                  </>
                )}
              </p>
            </div>

            <div className="rounded-2xl bg-[#1B2742]/80 border border-[#C9BCE8]/20 p-5 space-y-1.5">
              <p className="text-xs text-[#C9BCE8]/75">Pilihan Aca</p>
              <p className="text-base sm:text-lg font-semibold text-[#F2B8CF]">
                {latest
                  ? latest.choice === 'YES'
                    ? 'Menerima ajakan Al.'
                    : 'Belum siap menerima ajakan Al.'
                  : '—'}
              </p>
            </div>

            <div className="rounded-2xl bg-[#1B2742]/80 border border-[#C9BCE8]/20 p-5 flex items-center justify-between gap-3">
              <div className="space-y-1.5 min-w-0">
                <p className="text-xs text-[#C9BCE8]/75">Waktu Pengiriman</p>
                <p className="text-sm font-mono text-[#FFF9FC] tabular-nums truncate">
                  {latest ? formatDateTime(latest.submittedAt) : 'Belum ada jawaban.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadResponses()}
                disabled={loading}
                aria-label="Muat ulang jawaban"
                className="min-h-[40px] min-w-[40px] rounded-xl bg-[#10182C]/80 border border-[#C9BCE8]/20 flex items-center justify-center text-[#C9BCE8] hover:text-[#FFF9FC] transition-colors cursor-pointer shrink-0"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-300/35 px-4 py-3 text-sm text-[#FFF9FC]">
              {errorMsg}
            </div>
          )}

          {/* Daftar Jawaban */}
          {loading && responses.length === 0 ? (
            <div className="rounded-2xl bg-[#1B2742]/70 border border-[#C9BCE8]/15 p-8 space-y-4">
              <div className="h-5 w-48 bg-[#C9BCE8]/15 rounded animate-pulse" />
              <div className="h-24 w-full bg-[#C9BCE8]/10 rounded animate-pulse" />
            </div>
          ) : responses.length === 0 ? (
            <div className="rounded-2xl bg-[#1B2742]/70 border border-[#C9BCE8]/15 p-10 text-center space-y-2">
              <p className="font-serif text-2xl text-[#FFF9FC]">Belum ada jawaban.</p>
              <p className="text-sm text-[#C9BCE8]">
                Begitu Aca selesai membaca sampai halaman terakhir dan mengirim jawabannya, semuanya akan tersimpan dan muncul di sini.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {responses.map((item) => (
                <article
                  key={item.responseId}
                  className="rounded-2xl bg-[#1B2742]/85 border border-[#C9BCE8]/20 p-6 sm:p-7 space-y-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#C9BCE8]/15 pb-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#C9BCE8]">
                        <span>Dari {item.recipientName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatDateTime(item.submittedAt)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[11px] text-[#C9BCE8]/70">
                          {item.responseId}
                        </span>
                      </div>
                      <h3 className="font-serif text-2xl text-[#FFF9FC]">
                        {item.choice === 'YES'
                          ? 'Menerima ajakan Al.'
                          : 'Belum siap menerima ajakan Al.'}
                      </h3>
                      <p
                        className={`text-xs font-medium inline-flex items-center gap-1.5 ${
                          item.isRead ? 'text-[#C9BCE8]' : 'text-[#F2B8CF]'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>
                          {item.isRead ? 'Sudah dibaca oleh Al' : 'Belum dibaca oleh Al'}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleToggleRead(item)}
                        disabled={togglingReadId === item.responseId}
                        className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                          item.isRead
                            ? 'bg-[#10182C]/70 border-[#C9BCE8]/25 text-[#C9BCE8] hover:text-[#FFF9FC]'
                            : 'bg-[#F2B8CF] border-[#F2B8CF] text-[#10182C] hover:bg-[#FFF9FC]'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {togglingReadId === item.responseId
                            ? 'Menyimpan...'
                            : item.isRead
                              ? 'Tandai Belum Dibaca'
                              : 'Tandai Sudah Dibaca'}
                        </span>
                      </button>

                      {confirmDeleteId === item.responseId ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void handleConfirmDelete(item.responseId)}
                            disabled={deletingId === item.responseId}
                            className="min-h-[36px] px-3 rounded-lg bg-rose-500 text-white text-xs font-medium cursor-pointer"
                          >
                            {deletingId === item.responseId ? 'Menghapus...' : 'Konfirmasi Hapus'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[36px] px-3 rounded-lg bg-[#10182C] text-xs text-[#C9BCE8] cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.responseId)}
                          aria-label="Hapus catatan jawaban"
                          className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg bg-[#10182C]/70 border border-[#C9BCE8]/15 text-xs text-[#C9BCE8] hover:text-rose-300 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Balasan Chapter 1 ('Aca, mana Abunnya?') */}
                  {item.abunReply && (
                    <div className="rounded-xl bg-[#10182C]/70 border border-[#F2B8CF]/20 p-4 space-y-1.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#F2B8CF]">
                        Balasan di Chapter 01 (&ldquo;Aca, mana Abunnya?&rdquo;)
                      </p>
                      <p className="text-sm text-[#FFF9FC]/95 whitespace-pre-wrap leading-relaxed">
                        {item.abunReply}
                      </p>
                    </div>
                  )}

                  {item.choice === 'YES' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#F2B8CF]">
                          Wishlist Bersama
                        </p>
                        <p className="text-sm text-[#FFF9FC]/90 whitespace-pre-wrap leading-relaxed">
                          {item.wishlist || '—'}
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#F2B8CF]">
                          Rencana Pertama
                        </p>
                        <p className="text-sm text-[#FFF9FC]/90 whitespace-pre-wrap leading-relaxed">
                          {item.firstActivity || '—'}
                        </p>
                      </div>

                      <div className="md:col-span-2 space-y-1.5 pt-2 border-t border-[#C9BCE8]/10">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#C9BCE8]">
                          Pesan Pribadi
                        </p>
                        <p className="text-sm text-[#FFF9FC]/90 whitespace-pre-wrap leading-relaxed">
                          {item.personalMessage || '—'}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#C9BCE8]">
                          Jawaban Bebas &amp; Harapan Aca
                        </p>
                        <p className="text-sm text-[#FFF9FC]/90 whitespace-pre-wrap leading-relaxed">
                          {item.notReadyResponse || '—'}
                        </p>
                      </div>

                      <div className="space-y-1.5 pt-2 border-t border-[#C9BCE8]/10">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#D99BB7]">
                          Pesan Pribadi
                        </p>
                        <p className="text-sm text-[#FFF9FC]/90 whitespace-pre-wrap leading-relaxed">
                          {item.personalMessage || '—'}
                        </p>
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
