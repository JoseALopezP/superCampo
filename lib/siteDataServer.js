import { unstable_cache } from 'next/cache';
import { doc, getDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/firebase/config';
import { DEFAULT_SITE_DATA, mergeSiteData } from '@/lib/defaultSiteData';

async function fetchPublicDocWithTimeout() {
  if (!isFirebaseConfigured) {
    return { data: DEFAULT_SITE_DATA, fromFirestore: false };
  }

  try {
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Firestore SSR timeout')), 3500)
    );

    const snapshot = await Promise.race([
      getDoc(doc(db, 'app_data', 'public')),
      timeoutPromise,
    ]);

    if (snapshot && snapshot.exists()) {
      return {
        data: mergeSiteData(snapshot.data()),
        fromFirestore: true,
      };
    }

    return { data: DEFAULT_SITE_DATA, fromFirestore: true };
  } catch {
    return { data: DEFAULT_SITE_DATA, fromFirestore: false };
  }
}

export const getPublicSiteDataServer = unstable_cache(
  async () => fetchPublicDocWithTimeout(),
  ['super-campo-public-doc'],
  {
    revalidate: 300,
    tags: ['site-data'],
  }
);
