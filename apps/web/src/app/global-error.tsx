'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('CodeArena global error:', error);
  }, [error]);

  return (
    <html lang="en" className="dark">
      <body className="flex min-h-screen items-center justify-center bg-[#03040a] px-4 font-sans text-slate-100">
        <div className="max-w-md rounded-2xl border border-rose-400/35 bg-[#080c1c] p-7 text-center">
          <h1 className="text-xl font-bold text-white">Application Error</h1>
          <p className="mt-2 text-xs text-slate-300">
            {error.message || 'A fatal rendering error occurred.'}
          </p>
          {error.digest && (
            <p className="mt-2 font-mono text-[10px] text-slate-500">Digest: {error.digest}</p>
          )}
          <button
            type="button"
            onClick={reset}
            className="mt-5 rounded-xl bg-purple-600 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-500"
          >
            Reload Page
          </button>
        </div>
      </body>
    </html>
  );
}
