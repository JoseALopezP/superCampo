"use client";
import { SiteProvider } from '@/context/SiteContext';
import { CartProvider } from '@/context/CartContext';

export function Providers({ children, initialSiteData, initialFromFirestore }) {
  return (
    <SiteProvider
      initialSiteData={initialSiteData}
      initialFromFirestore={initialFromFirestore}
    >
      <CartProvider>{children}</CartProvider>
    </SiteProvider>
  );
}
