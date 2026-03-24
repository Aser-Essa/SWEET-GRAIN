export type Category = 'breads' | 'pastries' | 'cookies' | 'cakes' | 'seasonal' | 'all';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  image: string;
  badge?: string;
  isNew?: boolean;
}

export interface Review {
  id: string;
  author: string;
  quote: string;
  avatar: string;
}

export interface InstagramPost {
  id: string;
  image: string;
  username: string;
  likes?: number;
}

export interface Chef {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
}
