import { useEffect, useState } from 'react';
import { ListFilters } from '../types/fieldService';

export type AppRoute =
  | { view: 'jobs'; filters: ListFilters; path: string }
  | { view: 'job-detail'; jobId: string; path: string }
  | { view: 'job-complete'; jobId: string; path: string }
  | { view: 'navigation-map'; path: string }
  | { view: 'validation'; path: string }
  | { view: 'report'; path: string };

export const EMPTY_FILTERS: ListFilters = {
  status: 'all',
  technician: 'all',
  service: 'all',
  slot: 'all',
  q: '',
};

export function buildJobsPath(filters: ListFilters): string {
  const params = new URLSearchParams();
  if (filters.status && filters.status !== 'all') params.set('status', filters.status);
  if (filters.technician && filters.technician !== 'all') params.set('technician', filters.technician);
  if (filters.service && filters.service !== 'all') params.set('service', filters.service);
  if (filters.slot && filters.slot !== 'all') params.set('slot', filters.slot);
  if (filters.q.trim()) params.set('q', filters.q.trim());
  const qs = params.toString();
  return qs ? `/jobs?${qs}` : '/jobs';
}

export function parseHashRoute(rawHash: string): AppRoute {
  const cleaned = rawHash.replace(/^#/, '').trim();
  const normalized = cleaned === '' || cleaned === '/' ? '/jobs' : cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  const [pathname, queryString = ''] = normalized.split('?');
  const params = new URLSearchParams(queryString);

  if (pathname === '/navigation-map') {
    return { view: 'navigation-map', path: '/navigation-map' };
  }
  if (pathname === '/validation') {
    return { view: 'validation', path: '/validation' };
  }
  if (pathname === '/report') {
    return { view: 'report', path: '/report' };
  }
  if (pathname === '/jobs' || pathname === '/jobs/') {
    const filters: ListFilters = {
      status: params.get('status') || 'all',
      technician: params.get('technician') || 'all',
      service: params.get('service') || 'all',
      slot: params.get('slot') || 'all',
      q: params.get('q') || '',
    };
    return { view: 'jobs', filters, path: normalized };
  }

  const completeMatch = /^\/jobs\/([^/]*)\/complete\/?$/.exec(pathname);
  if (completeMatch) {
    return {
      view: 'job-complete',
      jobId: decodeURIComponent(completeMatch[1]),
      path: pathname,
    };
  }

  const detailMatch = /^\/jobs\/([^/]*)\/?$/.exec(pathname);
  if (detailMatch) {
    return {
      view: 'job-detail',
      jobId: decodeURIComponent(detailMatch[1]),
      path: pathname,
    };
  }

  // Any unmatched /jobs/... path falls into job-detail guard for explicit Not Found handling
  if (pathname.startsWith('/jobs/')) {
    return {
      view: 'job-detail',
      jobId: pathname.replace('/jobs/', ''),
      path: pathname,
    };
  }

  return { view: 'jobs', filters: { ...EMPTY_FILTERS }, path: '/jobs' };
}

export function navigateTo(path: string): void {
  const nextHash = `#${path.startsWith('/') ? path : `/${path}`}`;
  if (window.location.hash !== nextHash) {
    window.location.hash = nextHash;
  } else {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }
}

export function useHashRoute(): AppRoute {
  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute(window.location.hash));

  useEffect(() => {
    if (!window.location.hash || window.location.hash === '#') {
      window.history.replaceState(null, '', '#/jobs');
    }
    const handleHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return route;
}
