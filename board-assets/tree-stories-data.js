/* Load after the edition's GALINA_SCENES. Its people list links a narrative to the
   people it mentions; it deliberately differs from the list of people in a photo. */
(() => {
  "use strict";

  const catalog = [
    {
      kind: "memory", key: "birthday", tab: "Мне тоже 14", title: "Кирилл на четырнадцатилетии Антона",
      owner: "P-0001", people: ["P-0001", "P-0022"], image: "board-assets/mne-tozhe-14.webp"
    },
    {
      kind: "memory", key: "angren", tab: "В гостях у Дуни", title: "У бабушки Дуни в Ангрене",
      owner: "P-0016", people: ["P-0016", "P-0015", "P-0005", "P-0010", "P-0003"]
    },
    {
      kind: "memory", key: "philosophy", tab: "Пока я спал", title: "Пока я спал",
      owner: "P-0003", people: ["P-0003", "P-0001"], image: "board-assets/philosophy-1998.webp"
    },
    {
      kind: "find", key: "forge", title: "Кузница в Шихане",
      owner: "P-0017", people: ["P-0017", "P-0015"]
    },
    {
      kind: "find", key: "elena-press", tab: "Трио на снимке", title: "Трио на газетной фотографии и другие вырезки",
      owner: "P-0011", people: ["P-0011"]
    },
    {
      kind: "school", key: "tea", tab: "Английский чай", title: "Английский чай в школьном проекте", image: "board-assets/tea-calm.webp",
      owner: "P-0011", people: ["P-0011"]
    }
  ];

  catalog.push(...window.FamilyStoryPrints.catalog);

  const albumLabels = {
    wedding: {tab: "Свадьба", title: "Свадьба в понедельник", owner: "P-0005", image: "board-assets/galina-monday.webp"},
    letters: {title: "Письма в Ижевск", owner: "P-0005", image: "board-assets/galina-airmail.webp"},
    "three-brothers": {tab: "Три брата", title: "Три брата в Ачинске", owner: "P-0006"},
    vorkuta: {title: "Антон родился в Воркуте", owner: "P-0001"},
    suitcases: {tab: "Домой в Тулу", title: "Из Ачинска домой в Тулу", owner: "P-0005", image: "board-assets/galina-parcel.webp"},
    tula: {title: "В Туле её звали «тётя Марьясова»", owner: "P-0005"}
  };
  for (const scene of window.GALINA_SCENES) {
    const label = albumLabels[scene.id];
    if (label) catalog.push({kind: "album", key: scene.id, ...label, people: [...scene.people]});
  }
  window.FamilyStoryCatalog = catalog;
})();
