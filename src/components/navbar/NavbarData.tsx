import type { ReactNode } from 'react';
import { Home, User, Code, Palette, FileText, Layers } from 'lucide-react';

export type NavItem = {
  icon: ReactNode;
  label: string;
  labelJp: string;
  href: string;
  description: string;
};

export const navItems: NavItem[] = [
  {
    icon: <Home size={16} />,
    label: 'Home',
    labelJp: 'ホーム',
    href: '#home',
    description: 'Top of the page',
  },
  {
    icon: <User size={16} />,
    label: 'About',
    labelJp: '私について',
    href: '#about',
    description: 'Bio and what I\'m on',
  },
  {
    icon: <Code size={16} />,
    label: 'Journey',
    labelJp: '旅路',
    href: '/about',
    description: 'Timeline and stack',
  },
  {
    icon: <Palette size={16} />,
    label: 'Graphic Design',
    labelJp: 'デザイン',
    href: '/graphic-design',
    description: 'Design work',
  },
  {
    icon: <FileText size={16} />,
    label: 'Blog',
    labelJp: 'ブログ',
    href: '/blog',
    description: 'Writing',
  },
  {
    icon: <Layers size={16} />,
    label: 'Collection',
    labelJp: 'コレクション',
    href: '/collection',
    description: 'TCG binders',
  },
];
