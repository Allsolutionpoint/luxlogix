import type { Metadata } from 'next';
import { Inter, Poppins } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/src/components/AuthProvider.tsx';
import { MapsProvider } from '@/src/components/MapsProvider.tsx';
import { ToastProvider } from '@/src/components/ToastProvider.tsx';
import { Navbar } from '@/src/components/Navbar.tsx';
import { Footer } from '@/src/components/Footer.tsx';
import { FloatingSupportWidget } from '@/src/components/FloatingSupportWidget.tsx';
import { PageTransition } from '@/src/components/PageTransition.tsx';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-poppins',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'LuxLogix — All India Logistics & Transport',
  description:
    'Moving India Forward, One Delivery at a Time. Fast, Safe & Affordable Logistics Solutions Across India.',
  icons: {
    icon: '/assets/aistudio/LuxLogix_Green_Tech_Logo_7b395755.png',
  },
  openGraph: {
    title: 'LuxLogix — All India Logistics & Transport',
    description:
      'Book a truck, post a load, track shipments in real time, and verify pan-India PIN code coverage across 28 States and 8 Union Territories.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LuxLogix — All India Logistics & Transport',
    description:
      'Fast, Safe & Affordable Logistics Solutions Across India.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const mapsApiKey =
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '';

  return (
    <html lang="en" className={`${poppins.variable} ${inter.variable}`}>
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col bg-white text-[#0F1F3D] font-sans antialiased"
      >
        <ToastProvider>
          <AuthProvider>
            <MapsProvider apiKey={mapsApiKey}>
              <Navbar />
              <main className="flex-1">
                <PageTransition>{children}</PageTransition>
              </main>
              <Footer />
              <FloatingSupportWidget />
            </MapsProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
