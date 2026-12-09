import type { Metadata } from 'next';
import './styles.css';

export const metadata: Metadata = {
  title: 'Wadaag Chat',
  description: 'A simple AI chat with browser-local history.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
