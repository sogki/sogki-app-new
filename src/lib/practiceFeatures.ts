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
    title: "UI that isn't generic",
    titleJp: '普通じゃないUI',
    description: 'If it looks like every other SaaS site, I scrap it and start over.',
    descriptionJp: '他と同じに見えるなら作り直す。',
  },
  {
    id: 'live-data-systems',
    title: 'Live game tools',
    titleJp: 'ライブゲームツール',
    description: 'ARCPedia is live. Maps, items, events, raid stuff. Players actually open it.',
    descriptionJp: 'ARCPediaは本番。地図・アイテム・イベント・レイド。',
  },
  {
    id: 'collector-products',
    title: 'Collector stuff',
    titleJp: 'コレクター向け',
    description: 'Binderly: binders, prices, set tracking for Pokémon collectors. Closed beta.',
    descriptionJp: 'Binderly。バインダー・価格・セット進捗。クローズドベータ。',
  },
  {
    id: 'full-stack-ownership',
    title: 'Whole slice',
    titleJp: 'まるごと',
    description: "Schema to UI. I'd rather finish the thing than hand off a half-built mess.",
    descriptionJp: 'スキーマからUIまで自分で仕上げる。',
  },
  {
    id: 'scalable-foundations',
    title: 'Boring foundations',
    titleJp: '地味な基盤',
    description: "Data models and structure first, so later features don't wreck everything.",
    descriptionJp: '後で壊れないよう、先に構造を固める。',
  },
  {
    id: 'execution-speed',
    title: 'Ship first',
    titleJp: 'まず出す',
    description: 'Get it out. Watch people use it. Fix the dumb parts.',
    descriptionJp: '出して、見て、直す。',
  },
];
