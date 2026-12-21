import './globals.css';
import { Providers } from '@/components/Providers';
import { Navigation } from '@/components/Navigation';
import { getPublicSiteDataServer } from '@/lib/siteDataServer';
import { buildSiteMetadata } from '@/lib/seo';

export async function generateMetadata() {
  const { data } = await getPublicSiteDataServer();
  return buildSiteMetadata(data, 'home');
}

export default async function RootLayout({ children }) {
  const { data, fromFirestore } = await getPublicSiteDataServer();

  return (
    <html lang="es-AR">
      <body className="antialiased">
        <Providers initialSiteData={data} initialFromFirestore={fromFirestore}>
          <Navigation />
          {children}
        </Providers>
      </body>
    </html>
  );
}
