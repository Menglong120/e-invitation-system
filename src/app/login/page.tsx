'use client';

import { Suspense, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Heart, LogIn, Phone, UserPlus } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { TelegramLoginButton } from '@/components/TelegramLoginButton';
import type { TelegramAuthPayload } from '@/types';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get('next') || '/dashboard';
  const { login, register, loginWithTelegram } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(phone, password);
        router.push(nextUrl);
      } else {
        await register(name, phone, password);
        setName('');
        setPassword('');
        setMode('login');
        setSuccess('បង្កើតគណនីបានជោគជ័យ! សូមចូលប្រព័ន្ធដោយប្រើលេខទូរស័ព្ទ និងពាក្យសម្ងាត់របស់អ្នក។');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'មានបញ្ហាក្នុងការចូលប្រព័ន្ធ');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTelegramAuth(payload: TelegramAuthPayload) {
    setError('');
    setSubmitting(true);
    try {
      await loginWithTelegram(payload);
      router.push(nextUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'មានបញ្ហាក្នុងការចូលប្រព័ន្ធតាម Telegram');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-[82vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-3xl border border-[#EDE3DA] p-8 shadow-lg">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#7A1C24] text-white flex items-center justify-center mb-3 shadow-sm">
            <Heart className="w-5 h-5 fill-current" />
          </div>
          <h1 className="font-khmer-display text-2xl text-[#2B1B1D]">
            {mode === 'login' ? 'ចូលប្រព័ន្ធគណនីអ្នកប្រើប្រាស់' : 'ចុះឈ្មោះគណនីថ្មី'}
          </h1>
          <p className="mt-1.5 text-xs text-[#6E5659]">
            {mode === 'login'
              ? 'ចូលប្រព័ន្ធដោយប្រើលេខទូរស័ព្ទ Telegram ឬចូលផ្ទាល់តាម Telegram របស់អ្នក។'
              : 'បង្កើតគណនីឥតគិតថ្លៃដោយប្រើឈ្មោះ និងលេខទូរស័ព្ទ Telegram របស់អ្នក។'}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#F7EFEA] mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-2 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer ${
              mode === 'login' ? 'bg-white text-[#7A1C24] shadow-sm' : 'text-[#5E4B4E]'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" /> ចូលប្រព័ន្ធ
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setPhone('');
              setPassword('');
              setError('');
              setSuccess('');
            }}
            className={`py-2 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer ${
              mode === 'register' ? 'bg-white text-[#7A1C24] shadow-sm' : 'text-[#5E4B4E]'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" /> ចុះឈ្មោះថ្មី
          </button>
        </div>

        {success && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
            {success}
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold mb-1">ឈ្មោះពេញរបស់អ្នក *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ឧទាហរណ៍៖ សុខ ដារ៉ា"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E5D8CE]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold mb-1">លេខទូរស័ព្ទ Telegram *</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#8C7376] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="tel"
                inputMode="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="012 345 678 ឬ +855 12 345 678"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E5D8CE]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">ពាក្យសម្ងាត់ *</label>
            <input
              type="password"
              required
              minLength={4}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="យ៉ាងតិច ៤ តួអក្សរ"
              className="w-full px-4 py-2.5 rounded-xl border border-[#E5D8CE]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full bg-[#7A1C24] hover:bg-[#5C1219] text-white font-semibold transition disabled:opacity-60 cursor-pointer"
          >
            {submitting
              ? 'កំពុងដំណើរការ...'
              : mode === 'login'
              ? 'ចូលប្រព័ន្ធ'
              : 'បង្កើតគណនីឥឡូវនេះ'}
          </button>
        </form>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3 text-xs text-[#8C7376]">
          <div className="h-px flex-1 bg-[#EDE3DA]" />
          <span>ឬ</span>
          <div className="h-px flex-1 bg-[#EDE3DA]" />
        </div>

        {/* Telegram Login Option */}
        <TelegramLoginButton onAuth={handleTelegramAuth} disabled={submitting} />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">កំពុងផ្ទុក...</div>}>
      <LoginFormContent />
    </Suspense>
  );
}
