import type { Metadata } from 'next';
import './style.css';

export const metadata: Metadata = {
  title: 'Role Fit | CV Review',
  description: 'Compare your CV with a job posting and see the evidence behind the score.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
