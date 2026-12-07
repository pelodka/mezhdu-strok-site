(() => {
  'use strict';

  let edition = 0;

  function create({compact = false} = {}) {
    const id = 'school-tea-' + ++edition;
    const figure = document.createElement('figure');
    figure.className = compact ? 'school-print school-print-compact' : 'school-print';
    figure.innerHTML = `
      <button type="button" class="sp-poster" data-weather="calm" data-print-state="idle" aria-label="Поднять бурю" aria-expanded="false" aria-controls="${id}-meaning" aria-describedby="${id}-status">
        <span class="sp-letterboard" aria-hidden="true">
          <span class="sp-lockup" lang="en">
            <span class="sp-type-a">A</span>
            <span class="sp-type-storm"><i>S</i><i>T</i><i>O</i><i>R</i><i>M</i></span>
            <span class="sp-type-in">IN A</span><span class="sp-type-cup">TEACUP</span>
          </span>
          <span class="sp-invoke"><span>Поднять бурю</span><i>↗</i></span>
        </span>
        <span class="sp-scene">
          <img class="sp-calm-frame" src="board-assets/tea-calm.webp" width="887" height="887" alt="В фарфоровой чашке с синими цветами отражается одно облако.">
          <img class="sp-storm-frame" src="board-assets/tea-storm.webp" width="887" height="887" alt="Из чашки встаёт синяя волна. Бумажный кораблик со столовой ложкой вместо мачты попадает под молнию." aria-hidden="true">
          <span class="sp-wave" aria-hidden="true"><img src="board-assets/tea-storm.webp" width="887" height="887" alt=""></span>
        </span>
      </button>
      <div class="sp-result" id="${id}-status" role="status" aria-atomic="true">В чашке штиль.</div>
      <figcaption class="sp-caption">
        <p>Елена Михайловна Коренкова преподавала английский в тульской школе № 11.</p>
        <p>В 2021–2022 учебном году её ученица в Варшаве изучала историю английского чая и выражения со словом «чай». Елена Михайловна руководила проектом.</p>
        <div class="sp-meaning" id="${id}-meaning" hidden>
          <strong>Буря в стакане воды</strong><span>Так говорят, когда из-за пустяка поднимается большой шум.</span>
        </div>
      </figcaption>`;
    const button = figure.querySelector('.sp-poster');
    const action = button.querySelector('.sp-invoke span');
    const calmFrame = button.querySelector('.sp-calm-frame');
    const stormFrame = button.querySelector('.sp-storm-frame');
    const status = figure.querySelector('.sp-result');
    const meaning = figure.querySelector('.sp-meaning');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let revision = 0;

    button.addEventListener('click', () => {
      const activation = ++revision;
      const storm = button.dataset.weather === 'calm';
      button.dataset.weather = storm ? 'storm' : 'calm';
      button.dataset.printState = 'playing';
      action.textContent = storm ? 'Унять бурю' : 'Поднять бурю';
      button.setAttribute('aria-label', action.textContent);
      calmFrame.setAttribute('aria-hidden', String(storm));
      stormFrame.setAttribute('aria-hidden', String(!storm));
      if (!storm) {
        meaning.hidden = true;
        button.setAttribute('aria-expanded', 'false');
      }
      status.textContent = '';

      function settle() {
        if (activation !== revision) return;
        button.dataset.printState = 'complete';
        meaning.hidden = !storm;
        button.setAttribute('aria-expanded', String(storm));
        status.textContent = storm
          ? 'A storm in a teacup. Буря в стакане воды. Из-за пустяка поднялся большой шум.'
          : 'Буря утихла. В чашке снова штиль.';
      }
      // getAnimations flushes the new styles and includes transitions still in their stagger delay.
      const motion = reduced.matches ? [] : (button.getAnimations?.({subtree: true}) || []);
      if (motion.length) Promise.allSettled(motion.map(animation => animation.finished)).then(settle);
      else settle();
    });
    return figure;
  }

  const trioPlate = {src: "https://tsput.ru/fb/Gazeta/Za_ped_kadr/1978/files/assets/common/page-html5-substrates/page0034_2.jpg", crop: true};

  const clippings = [
    {
      key: 'choir', year: '1978', tab: 'Трио', paper: 'За педагогические кадры',
      issue: 'Тула · 4 мая 1978 · № 16', page: 2,
      title: 'Трио с иняза',
      story: 'Ирина Панькина и Елена Колодкина организовали хор факультета иностранных языков. Об этом написала декан Э. В. Плавская после институтского смотра. На той же полосе газета напечатала фотографию студенческого трио.',
      link: 'https://tsput.ru/fb/Gazeta/Za_ped_kadr/1978/34/'
    },
    {
      key: 'camp', year: '1979', tab: '«Чайка»', paper: 'За педагогические кадры',
      issue: 'Тула · 4 октября 1979 · № 14', page: 2,
      title: 'Первый опыт',
      story: 'Летом в лагере «Чайка» у воспитательницы Е. Колодкиной в отряде было 47 детей. Поначалу они сами подсказывали, во что хотят играть. Учились и взрослые. Инструктор показал им «Лабиринт», «Нитку, веревочку» и «Картошку». Перед началом учебного года ребята сами устроили встречу.',
      quote: 'Пришли почти все, приехали даже из Новомосковска.',
      byline: 'Е. Колодкина, студентка IV курса иняза',
      link: 'https://tsput.ru/fb/Gazeta/Za_ped_kadr/1979/30/'
    },
    {
      key: 'conference', year: '2021', tab: 'Карантин', paper: 'ШкольнАЯ',
      issue: 'Варшава · март 2021 · № 70', page: 7,
      title: '«Можно ли не прибавить в весе во время карантина?»',
      story: 'С таким вопросом пятеро десятиклассников вышли к слушателям в актовом зале школы при Посольстве России в Польше. На школьной конференции 18 марта они представляли проект, которым руководила Елена Михайловна Коренкова.',
      link: 'https://schoolrp.ru/newsyte/izdaniy/gaz2020/G2.pdf#page=7'
    }
  ];

  function createClippings() {
    const id = 'school-clippings-' + ++edition;
    const details = document.createElement('details');
    details.className = 'school-clippings';
    details.innerHTML = `
      <summary>Газетные вырезки</summary>
      <div class="sp-clips" role="tablist" aria-label="Газетные выпуски">
        ${clippings.map((clip, i) => `
          <button type="button" role="tab" id="${id}-tab-${i}" aria-controls="${id}-sheet-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">
            <strong>${clip.year}</strong> <span>${clip.tab}</span>
          </button>`).join('')}
      </div>
      ${clippings.map((clip, i) => `
        <section class="sp-sheet" id="${id}-sheet-${i}" role="tabpanel" aria-labelledby="${id}-tab-${i}" tabindex="0" ${i ? 'hidden' : ''}>
          <header><p class="sp-masthead">${clip.paper}</p><p class="sp-imprint">${clip.issue}</p></header>
          <h3>${clip.title}</h3>
          ${clip.key === 'choir' ? `
            <figure class="clip-trio-photo">
              <a href="${clip.link}" target="_blank" rel="noopener noreferrer">
                <span class="sp-trio-frame">
                  <img alt="Трио факультета иностранных языков на снимке в газете 1978 года." referrerpolicy="no-referrer">
                </span>
                <span class="sp-trio-fallback" hidden>Посмотреть фотографию трио в номере газеты ↗</span>
              </a>
              <figcaption>В подписи к снимку — Ирина Панькина, Галина Селютина и Елена Колодкина.</figcaption>
            </figure>` : ''}
          <p class="sp-report">${clip.story}</p>
          ${clip.quote ? `<blockquote>«${clip.quote}»<cite>${clip.byline}</cite></blockquote>` : ''}
          <footer><a href="${clip.link}" target="_blank" rel="noopener noreferrer">Открыть газету, с. ${clip.page}<span aria-hidden="true"> ↗</span></a><span class="sp-local" data-press-local="${clip.key}"></span></footer>
        </section>`).join('')}
      <p class="sp-attribution">Девичья фамилия мамы Ирины — Колодкина. Она училась в том же институте в те же годы. Возможно, в обеих тульских вырезках речь о ней.</p>`;

    const tabs = [...details.querySelectorAll('[role="tab"]')];
    const sheets = [...details.querySelectorAll('[role="tabpanel"]')];
    const note = details.querySelector('.sp-attribution');
    const photo = details.querySelector('.clip-trio-photo');
    const frame = photo.querySelector('.sp-trio-frame');
    const image = frame.querySelector('img');
    frame.classList.toggle('sp-trio-crop', trioPlate.crop);
    image.addEventListener('error', () => {
      frame.hidden = true;
      photo.querySelector('.sp-trio-fallback').hidden = false;
    }, {once: true});
    details.addEventListener('toggle', () => {
      if (details.open && !image.hasAttribute('src')) image.src = trioPlate.src;
    });
    function select(index) {
      note.hidden = clippings[index].key === 'conference';
      tabs.forEach((tab, i) => {
        tab.tabIndex = i === index ? 0 : -1;
        tab.setAttribute('aria-selected', String(i === index));
        sheets[i].hidden = i !== index;
      });
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i));
      tab.addEventListener('keydown', event => {
        const destinations = {
          ArrowLeft: (i - 1 + tabs.length) % tabs.length,
          ArrowRight: (i + 1) % tabs.length,
          Home: 0,
          End: tabs.length - 1
        };
        if (!Object.hasOwn(destinations, event.key)) return;
        event.preventDefault();
        select(destinations[event.key]);
        tabs[destinations[event.key]].focus();
      });
    });
    return details;
  }

  window.FamilySchoolPrint = {create, createClippings};
})();
