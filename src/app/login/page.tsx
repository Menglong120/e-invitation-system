'use client';

import { Suspense, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Heart, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get('next') || '/dashboard';
  const { login, register } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('dara.sokha@example.com');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      router.push(nextUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'មានបញ្ហាក្នុងការចូលប្រព័ន្ធ');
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
              ? 'ចូលប្រព័ន្ធដើម្បីគ្រប់គ្រងធៀបការអនឡាញ បញ្ជីភ្ញៀវ និងការឆ្លើយតប RSVP របស់អ្នក។'
              : 'បង្កើតគណនីឥតគិតថ្លៃដើម្បីរក្សាទុក និងចែករំលែកធៀបការអនឡាញរបស់អ្នក។'}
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
              setEmail('');
              setPassword('');
              setError('');
            }}
            className={`py-2 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer ${
              mode === 'register' ? 'bg-white text-[#7A1C24] shadow-sm' : 'text-[#5E4B4E]'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" /> ចុះឈ្មោះថ្មី
          </button>
        </div>

        {mode === 'login' && (
          <div className="mb-4 p-3 rounded-xl bg-[#FAF5F0] border border-[#EDE3DA] text-xs text-[#5E4B4E]">
            គណនីសាកល្បង៖ <code className="font-semibold">dara.sokha@example.com</code> /{' '}
            <code className="font-semibold">123456</code>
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
            <label className="block text-xs font-semibold mb-1">អ៊ីមែល *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-2.5 rounded-xl border border-[#E5D8CE]"
            />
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
