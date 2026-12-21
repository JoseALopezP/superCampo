import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';

export async function POST() {
  try {
    try {
      revalidateTag('site-data', 'max');
    } catch {
      try {
        revalidateTag('site-data');
      } catch {
        // Fallback cubierto por revalidatePath
      }
    }
    revalidatePath('/', 'layout');
    revalidatePath('/');
    revalidatePath('/ventas');
    revalidatePath('/sitemap.xml');
    revalidatePath('/robots.txt');

    return NextResponse.json({ revalidated: true, timestamp: Date.now() });
  } catch (error) {
    return NextResponse.json(
      { revalidated: false, error: error?.message || 'Error al revalidar caché' },
      { status: 500 }
    );
  }
}
