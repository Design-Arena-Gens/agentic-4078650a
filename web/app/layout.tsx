import './globals.css';
import type { Metadata } from 'next';
import { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'MedAI - Doctor Appointments',
  description: 'Book doctor appointments with an AI assistant',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50">
        <header className="border-b bg-white">
          <div className="container flex items-center justify-between py-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-md bg-brand-600" />
              <span className="text-lg font-semibold">MedAI</span>
            </div>
            <nav className="text-sm text-gray-600">
              <a className="hover:text-brand-700" href="/">Book</a>
            </nav>
          </div>
        </header>
        <main className="container py-8">{children}</main>
        <footer className="border-t bg-white">
          <div className="container py-6 text-center text-xs text-gray-500">
            ? {new Date().getFullYear()} MedAI
          </div>
        </footer>
      </body>
    </html>
  );
}
