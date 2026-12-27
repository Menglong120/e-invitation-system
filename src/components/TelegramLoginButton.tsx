'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import type { TelegramAuthPayload } from '@/types';

interface TelegramLoginButtonProps {
  onAuth: (payload: TelegramAuthPayload) => void | Promise<void>;
  disabled?: boolean;
}

export function TelegramLoginButton({ onAuth, disabled }: TelegramLoginButtonProps) {
  const botUsername = (process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || '').replace(/^@/, '').trim();
  const containerRef = useRef<HTMLDivElement>(null);
  const onAuthRef = useRef(onAuth);
  const rawId = useId();
  const [showSetupHint, setShowSetupHint] = useState(false);

  useEffect(() => {
    onAuthRef.current = onAuth;
  }, [onAuth]);

  useEffect(() => {
    if (!botUsername || !containerRef.current) return;

    const callbackName = `__onTelegramAuth_${rawId.replace(/[^a-zA-Z0-9_]/g, '_')}`;
    const win = window as unknown as Record<string, (data: TelegramAuthPayload) => void>;
    win[callbackName] = (data: TelegramAuthPayload) => {
      void onAuthRef.current(data);
    };

    const container = containerRef.current;
    container.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://telegram.org/js/telegram-widget.js?22';
    script.async = true;
    script.setAttribute('data-telegram-login', botUsername);
    script.setAttribute('data-size', 'large');
    script.setAttribute('data-radius', '20');
    script.setAttribute('data-userpic', 'false');
    script.setAttribute('data-onauth', `${callbackName}(user)`);
    script.setAttribute('data-request-access', 'write');
    container.appendChild(script);

    return () => {
      delete win[callbackName];
      container.innerHTML = '';
    };
  }, [botUsername, rawId]);

  if (botUsername) {
    return (
      <div
        style={{ colorScheme: 'light' }}
        className={`w-full rounded-2xl bg-[#FAF5F0] border border-[#EDE3DA] px-4 py-3.5 flex flex-col items-center gap-2.5 ${
          disabled ? 'pointer-events-none opacity-60' : ''
        }`}
      >
        <p className="text-[11px] font-medium text-[#6E5659] text-center">
          ចូលប្រព័ន្ធរហ័សដោយមិនបាច់វាយពាក្យសម្ងាត់
        </p>
        <div
          ref={containerRef}
          style={{ colorScheme: 'light' }}
          className="telegram-widget-shell inline-flex items-center justify-center rounded-full overflow-hidden min-h-[40px] shadow-sm hover:shadow transition"
        />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setShowSetupHint((prev) => !prev)}
        className="w-full py-2.5 px-4 rounded-full bg-[#229ED9] hover:bg-[#1b8cc2] text-white text-sm font-semibold transition flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer shadow-sm"
      >
        <Send className="w-4 h-4" />
        ចូលប្រព័ន្ធតាម Telegram
      </button>
      {showSetupHint && (
        <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900 leading-relaxed">
          ដើម្បីបើកដំណើរការចូលតាម Telegram សូមកំណត់{' '}
          <code className="font-semibold">NEXT_PUBLIC_TELEGRAM_BOT_USERNAME</code> និង{' '}
          <code className="font-semibold">TELEGRAM_BOT_TOKEN</code> ពី <strong>@BotFather</strong>{' '}
          ក្នុងឯកសារ <code className="font-semibold">.env</code> (និងកំណត់ domain តាម{' '}
          <code className="font-semibold">/setdomain</code>)។
        </div>
      )}
    </div>
  );
}
