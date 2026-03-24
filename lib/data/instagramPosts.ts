import { InstagramPost } from '../types';

export const instagramPosts: InstagramPost[] = [
  { id: 'ig1', image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=800', username: 'savannahnguyen' },
  { id: 'ig2', image: 'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=800', username: 'guyhawkins' },
  { id: 'ig3', image: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=800', username: 'jennywilson' },
  { id: 'ig4', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=800', username: 'guyhawkins' }
];

export const galleryPosts: InstagramPost[] = [
  ...instagramPosts,
  { id: 'ig5', image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800', username: 'cameronw' },
  { id: 'ig6', image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800', username: 'brooklyns' },
  { id: 'ig7', image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800', username: 'robertfox' },
  { id: 'ig8', image: 'https://images.unsplash.com/photo-1486427944299-d1955d23e34d?w=800', username: 'janeC' },
  { id: 'ig9', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800', username: 'leslies' },
  { id: 'ig10', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=800', username: 'kristinw' },
  { id: 'ig11', image: 'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=800', username: 'darrells' },
  { id: 'ig12', image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=800', username: 'bessiec' },
];
