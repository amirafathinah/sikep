import { useEffect } from 'react';

export interface PageMetadata {
  title: string;
  description: string;
  robots?: 'index, follow' | 'noindex, nofollow';
  canonicalPath?: string;
}

function setMetaTag(attribute: 'name' | 'property', key: string, content: string): void {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function setCanonicalLink(url: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

/**
 * Updates document title, OpenGraph, Twitter, canonical, and robots meta tags safely per route.
 */
export function usePageMetadata({
  title,
  description,
  robots = 'index, follow',
  canonicalPath,
}: PageMetadata): void {
  useEffect(() => {
    const safeOrigin = window.location.origin;
    const safePath = canonicalPath ?? window.location.pathname;
    const canonicalUrl = `${safeOrigin}${safePath}`;

    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'robots', robots);

    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', canonicalUrl);

    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);

    setCanonicalLink(canonicalUrl);
  }, [title, description, robots, canonicalPath]);
}
