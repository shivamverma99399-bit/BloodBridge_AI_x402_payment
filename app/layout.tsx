import type { Metadata } from 'next';
import './globals.css';
import { OrgProvider } from '@/components/org-context';

export const metadata: Metadata = {
  title: 'BloodBridge AI | Enterprise AI Intelligence Layer for Hospital Blood Systems',
  description:
    'Integrate predictive shortage algorithms, automated crossmatching, and waste minimization directly into your existing hospital ERP via simple REST APIs.',
  keywords: [
    'Blood AI API',
    'Hospital Inventory AI',
    'Blood Shortage Prediction',
    'AI Crossmatch Recommendation',
    'Healthcare APIs',
    'HL7 FHIR Intelligence'
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="light scroll-smooth">
      <body className="bg-slate-50 text-slate-900 antialiased min-h-screen flex flex-col">
        <OrgProvider>{children}</OrgProvider>
      </body>
    </html>
  );
}

