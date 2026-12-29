import { error } from '@sveltejs/kit';
import { docSlugs, getDoc } from '$lib/docs';

export const prerender = true;

export function entries() {
  return docSlugs.filter((slug) => slug !== '').map((slug) => ({ slug }));
}

export function load({ params }: { params: { slug: string } }) {
  const doc = getDoc(params.slug);
  if (!doc) throw error(404, 'Not found');
  return { title: doc.title, html: doc.html, slug: doc.slug };
}
