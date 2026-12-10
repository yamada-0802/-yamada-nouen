// 箱の玉数と税込・送料込みの仮価格。確定時はここで更新する。
const farmCatalog = {
  shipping: { included: true, regionalSurcharges: {} },
  products: [
    {
      id: 'red', name: '祭りばやしRG', flesh: '赤肉',
      image: 'assets/images/watermelon-red.webp',
      description: 'シャリッとした食感とみずみずしさが魅力の、山田農園の主力品種です。',
      boxes: [{ count: 1, price: 5000 }, { count: 2, price: 9500 }]
    },
    {
      id: 'gold', name: '金色羅皇', flesh: '黄肉',
      image: 'assets/images/watermelon-yellow.webp',
      description: '鮮やかな黄色い果肉が特徴のすいかです。南魚沼の畑で一玉一玉育てています。',
      boxes: [{ count: 1, price: 6980 }, { count: 2, price: 13500 }]
    }
  ]
};
