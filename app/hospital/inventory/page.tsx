'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function InventoryRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/hospital/clinical');
  }, [router]);

  return (
    <div className="p-8 text-center text-xs font-mono text-slate-400">
      Redirecting to Layer 1 Blood Bank Operational Workspace (/hospital/clinical)...
    </div>
  );
}
