import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Coast Trip',
    short_name: 'CoastTrip',
    description: 'Pacific Coast Highway — Sacramento to Los Angeles, Jun 29 – Jul 1, 2026',
    start_url: '/',
    display: 'standalone',
    background_color: '#1C1917',
    theme_color: '#1C1917',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
