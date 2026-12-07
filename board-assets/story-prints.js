/* Family stories told in two impressions of the same plate. The people listed
   here share the story. Their kinship is recorded separately in the tree. */
(() => {
  'use strict';

  const plates = [
    {
      key: 'chita', title: 'Красноярск — Чита',
      people: ['P-0014', 'P-0130', 'P-0131', 'P-0132', 'P-0005'],
      image: 'board-assets/chita-ore.webp',
      source: 'С. А. Мельницкая. Виктор Петрович Мязин в «Энциклопедии Забайкалья»',
      url: 'https://ez.chita.ru/encycl/person/?id=6119',
      sides: [
        {
          art: 'Над берегом и мостом встают грани большого куска руды.',
          mark: 'Красноярск', action: 'Повернуть к Чите', voice: 'Галина Марьясова о своём дяде',
          text: 'В Красноярске Виктор Мязин преподавал в институте цветных металлов. Его жену звали Валентина. Из двух сыновей дяди Галина помнила по имени одного — Константина. Позже семья жила в Чите.'
        },
        {
          art: 'Грани камня переходят в горы и страницы раскрытой книги.',
          mark: 'Чита', action: 'Вернуть Красноярск', voice: 'Из биографии Виктора',
          text: 'В 1968 году Виктор Петрович окончил Красноярский институт цветных металлов. Десять лет спустя он возглавил в Чите кафедру обогащения полезных ископаемых.'
        }
      ]
    },
    {
      key: 'misha-nelli', title: 'Миша и Нэлли',
      people: ['P-0140', 'P-0142'], image: 'board-assets/misha-nelli.webp',
      source: 'Галина Марьясова. «История семьи из воспоминания родных»',
      sides: [
        {
          art: 'На левой странице тетради двое школьников.',
          mark: 'Бугуруслан · 1950', action: 'Перелистнуть в 1951 год', voice: 'Милёк',
          text: 'Так дома звали Михаила Нестеренко. В Бугуруслане он и пятнадцатилетняя Нэлли Алексеева учились в одной школе. Галина писала, что Миша полюбил «эту кудрявую рыженькую девчонку».'
        },
        {
          art: 'На правой странице тетради вдаль уходят железнодорожные пути.',
          mark: 'Москва · 1951', action: 'Вернуться в 1950 год', voice: '«История Миши и Нэлли»',
          text: 'Миша поступил в московский институт инженеров железнодорожного транспорта. «Свою любовь Алексееву Нэлли он не теряет из вида», — писала Галина и отсылала читателя к отдельной истории о них двоих.',
          record: {
            heading: 'МИИТ · выпуск 1956 года',
            text: 'В списке эксплуатационного факультета под № 645 стоит «Нестеренко Михаил Лаврент.»',
            link: '«Выпускники МИИТа», том 1, с. 194–195',
            url: 'https://www.neystadt.org/leonid/graduates.pdf#page=388'
          }
        }
      ]
    },
    {
      key: 'sunflowers', title: 'Ни одного сорняка',
      people: ['P-0007', 'P-0140'], image: 'board-assets/akulina-sunflowers.webp',
      source: 'Галина Марьясова. «История семьи из воспоминания родных»',
      sides: [
        {
          art: 'Корзинка подсолнечника крупным планом.',
          mark: 'За один день', action: 'Пройти по полю', voice: 'Акулина и подсолнухи',
          text: 'Мише оставался год до конца школы. Его мама Акулина сказала, чтобы он продолжал учиться, а сама бралась за работу. Однажды женщина, служившая в милиции, наняла её прополоть большое поле подсолнухов. Обещала щедро заплатить, если Акулина управится за день.'
        },
        {
          art: 'За крупным подсолнухом открывается всё поле. Две женщины идут по рядам.',
          mark: 'После обеда', action: 'Вернуться к уговору', voice: 'Работа уже сделана',
          text: 'На следующий день Акулина пришла после обеда и сказала, что закончила. Хозяйка не поверила. Они пошли смотреть. Та «обошла сама все поле и не смогла найти ни одного сорняка». Пришлось заплатить, как уговорились.'
        }
      ]
    }
  ];

  const catalog = plates.map(({key, title, image, people}) => ({kind: 'find', key, title, image, people, owner: people[0]}));
  function node(tag, className, text) {
    const element = document.createElement(tag);
    element.className = className;
    if (text) element.textContent = text;
    return element;
  }
  function illustration(path, className) {
    const image = node('img', className);
    image.alt = '';
    image.decoding = 'async';
    image.draggable = false;
    image.src = path;
    return image;
  }

  let serial = 0;
  function create(key) {
    const plate = plates.find(item => item.key === key);
    const sheet = node('details', 'story-print');
    sheet.dataset.plate = key;
    sheet.dataset.side = '0';
    const summary = node('summary', 'story-print-summary');
    summary.append(illustration(plate.image, 'story-print-thumb'), node('span', '', plate.title));
    const change = node('button', 'story-print-turn');
    change.type = 'button';
    const frame = node('span', 'story-print-frame');
    frame.setAttribute('aria-hidden', 'true');
    const base = illustration(plate.image, 'story-print-image');
    const second = node('span', 'story-print-impression');
    second.append(illustration(plate.image, 'story-print-image'));
    frame.append(base, second);
    const action = node('span', 'story-print-action');
    change.append(frame, action);

    const passage = node('div', 'story-print-passages');
    passage.id = 'story-print-passage-' + ++serial;
    passage.setAttribute('aria-live', 'polite');
    passage.setAttribute('aria-atomic', 'true');
    change.setAttribute('aria-controls', passage.id);
    for (const side of plate.sides) {
      const page = node('div', 'story-print-page');
      const line = node('div', 'story-print-line');
      line.append(node('span', 'story-print-mark', side.mark));
      page.append(line, node('h3', 'story-print-voice', side.voice), node('p', 'story-print-text', side.text));
      if (side.record) {
        const note = node('aside', 'story-print-record');
        const link = node('a', '', side.record.link);
        link.href = side.record.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        note.append(node('strong', '', side.record.heading), node('p', '', side.record.text), link);
        page.append(note);
      }
      passage.append(page);
    }
    let current = 0;
    function setSide(index) {
      current = index;
      sheet.dataset.side = String(index);
      action.textContent = plate.sides[index].action;
      change.setAttribute('aria-description', plate.sides[index].art);
      for (let i = 0; i < passage.children.length; i++) {
        passage.children[i].setAttribute('aria-hidden', String(i !== index));
      }
    }
    change.addEventListener('click', () => setSide(1 - current));
    setSide(0);
    const source = node('div', 'story-print-source');
    const credit = node(plate.url ? 'a' : 'cite', '', plate.source);
    if (plate.url) {
      credit.href = plate.url;
      credit.target = '_blank';
      credit.rel = 'noopener noreferrer';
    }
    source.append(credit);
    sheet.append(summary, change, passage, source);
    return sheet;
  }

  window.FamilyStoryPrints = {catalog, create};
})();
