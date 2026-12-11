export type PracticeFeature = {
  id: string;
  title: string;
  titleJp: string;
  description: string;
  descriptionJp: string;
};

export const PRACTICE_FEATURES: PracticeFeature[] = [
  {
    id: 'product-delivery',
    title: 'Product-Led Frontend',
    titleJp: 'プロダクト主導のフロントエンド',
    description:
      'I design and build interfaces that are opinionated, branded, and conversion-aware, not just component demos.',
    descriptionJp: 'コンポーネント実装だけでなく、ブランドと成果を意識したUIを設計・実装。',
  },
  {
    id: 'live-data-systems',
    title: 'Live Data Experiences',
    titleJp: 'リアルタイムデータ体験',
    description:
      'ARCPedia demonstrates event tracking, map/data exploration, and practical utility workflows in production.',
    descriptionJp: 'ARCPediaで、イベント追跡・地図探索・実用的なワークフローを本番運用。',
  },
  {
    id: 'collector-products',
    title: 'Collector-Focused Products',
    titleJp: 'コレクター向けプロダクト',
    description:
      'Binderly TCG — my main project — brings binders, pricing, and discovery together for Pokémon collectors in closed beta.',
    descriptionJp: 'メインプロジェクトのBinderly TCGで、バインダー・価格・発見をコレクター向けに統合。',
  },
  {
    id: 'full-stack-ownership',
    title: 'Full-Stack Ownership',
    titleJp: 'フルスタック開発力',
    description:
      'From database and API design to polished UI delivery, I handle complete product slices independently.',
    descriptionJp: 'DB設計からAPI、UI仕上げまで、一人でエンドツーエンドに完遂可能。',
  },
  {
    id: 'scalable-foundations',
    title: 'Scalable Foundations',
    titleJp: '拡張可能な基盤',
    description:
      'I architect data models and app structure to support feature velocity without sacrificing maintainability.',
    descriptionJp: '保守性を維持しながら、機能追加の速度を高める設計を実践。',
  },
  {
    id: 'execution-speed',
    title: 'Fast Iteration, High Polish',
    titleJp: '高速改善と高品質',
    description:
      'I ship quickly, test with real users, and continuously refine based on behavior and feedback.',
    descriptionJp: '素早くリリースし、実ユーザーの反応を元に継続改善。',
  },
];
