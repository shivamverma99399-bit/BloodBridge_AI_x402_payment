'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ActivityLogRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/hospital');
  }, [router]);

  return (
    <div className="p-8 text-center text-xs font-mono text-slate-400">
      Redirecting to AI Command Center (/hospital)...
    </div>
  );
}
