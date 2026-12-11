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
    description: 'Return to the start',
  },
  {
    icon: <User size={16} />,
    label: 'About',
    labelJp: '私について',
    href: '#about',
    description: 'Who I am and what I focus on',
  },
  {
    icon: <Code size={16} />,
    label: 'Journey',
    labelJp: '旅路',
    href: '/about',
    description: 'Timeline and tech stack',
  },
  {
    icon: <Palette size={16} />,
    label: 'Graphic Design',
    labelJp: 'デザイン',
    href: '/graphic-design',
    description: 'Client design collections and assets',
  },
  {
    icon: <FileText size={16} />,
    label: 'Blog',
    labelJp: 'ブログ',
    href: '/blog',
    description: 'Posts on engineering and design',
  },
  {
    icon: <Layers size={16} />,
    label: 'Collection',
    labelJp: 'コレクション',
    href: '/collection',
    description: 'Pokemon TCG binders and cards',
  },
];
