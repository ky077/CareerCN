(async function () {
  const code = new URLSearchParams(location.search).get('code');
  const isCategory = location.pathname.endsWith('explore1.html');
  const main = document.querySelector('main');
  if (!main) return;
  main.querySelectorAll('.explore-slider-list .list-group-item-action[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const target = document.getElementById(link.hash.slice(1));
      if (!target || target.getClientRects().length === 0) return;
      event.preventDefault();
      const headerHeight = document.querySelector('header .navbar')?.getBoundingClientRect().height || 0;
      const top = window.scrollY + target.getBoundingClientRect().top - headerHeight - 12;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      main.querySelectorAll('.explore-slider-list .list-group-item-action').forEach(item => item.classList.toggle('active', item === link));
    });
  });
  const defaultCategory = isCategory && (!code || code === '03');
  const defaultMajor = !isCategory && (!code || code === '030101K');
  const dataFile = defaultCategory ? 'disc-03.json'
    : defaultMajor ? 'major-030101K.json'
    : !isCategory && code === '050201' ? 'major-050201.json' : null;
  const read = async file => {
    const response = await fetch('Content/json/' + file);
    if (!response.ok) throw Error('load');
    return response.json();
  };
  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function renderComparison(body, items) {
    const table = element('table');
    const tbody = element('tbody');
    (items || []).forEach(item => {
      const row = element('tr');
      const heading = element('th');
      heading.appendChild(element('h4', 'card-subtitle', item.name));
      const description = element('td');
      description.appendChild(element('p', '', item.description));
      row.append(heading, description);
      tbody.appendChild(row);
    });
    table.appendChild(tbody);
    body.replaceChildren(table);
  }
  function renderSchools(body, groups) {
    body.replaceChildren();
    (groups || []).forEach(group => {
      const heading = element('h4', 'card-subtitle', group.name);
      heading.appendChild(element('small', '', group.description));
      const subtext = element('div', 'card-subtext');
      const row = element('div', 'row row-cols-1 row-cols-md-2 g-4 pt-3');
      (group.schools || []).forEach(school => {
        const column = element('div', 'col');
        const panel = element('div', 'card-panel');
        panel.append(element('h5', 'card-panel-title', school.name), element('p', '', school.description));
        column.appendChild(panel);
        row.appendChild(column);
      });
      subtext.appendChild(row);
      body.append(heading, subtext);
    });
  }
  function fillCards(cards) {
    for (const [id, data] of Object.entries(cards || {})) {
      const card = main.querySelector('#' + id);
      if (!card) continue;
      const heading = card.querySelector('.card-title');
      const headingText = heading?.querySelector('.card-title-text');
      if (headingText) headingText.textContent = data.title;
      else if (heading && id !== 'admission') heading.textContent = data.title;
      const body = card.querySelector('.card-text');
      if (!body) continue;
      if (id === 'compare' && data.items) { renderComparison(body, data.items); continue; }
      if (id === 'school' && data.groups) { renderSchools(body, data.groups); continue; }
      const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
      const slots = [];
      while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) slots.push(walker.currentNode);
      if (slots.length !== data.content.length) { console.error('卡片内容数量不符：' + id); continue; }
      slots.forEach((slot, index) => { slot.nodeValue = data.content[index].text; });
    }
  }
  try {
    const [data, catalog] = await Promise.all([
      dataFile ? read(dataFile) : Promise.resolve(null),
      code && !defaultCategory && !defaultMajor ? read('disc-major-catalog.json') : Promise.resolve(null)
    ]);
    if (data) {
      fillCards(data.cards);
      main.querySelectorAll('.page-header .card-label, .explore-slider-title .card-label').forEach(node => { node.textContent = data.name; });
      main.querySelectorAll('.page-header .card-code, .explore-slider-title .card-code').forEach(node => { node.textContent = data.code; });
    }
    let category, group, item;
    if (catalog) {
      if (isCategory) category = (catalog.data || []).find(entry => entry.code === code);
      else for (const entry of catalog.data || []) for (const major of entry.majors || []) {
        const match = (major.items || []).find(value => value.code === code);
        if (match) { category = entry; group = major; item = match; }
      }
      if (!category || (!isCategory && !item)) throw Error('missing');
      const name = isCategory ? category.name : item.name;
      main.querySelectorAll('.page-header .card-label, .explore-slider-title .card-label').forEach(node => node.textContent = name);
      main.querySelectorAll('.page-header .card-code, .explore-slider-title .card-code').forEach(node => node.textContent = code);
      const crumbs = main.querySelectorAll('.breadcrumb-item');
      if (isCategory) crumbs[crumbs.length - 1].textContent = name + '门类';
      else {
        crumbs[2].replaceChildren();
        const link = document.createElement('a');
        link.href = 'explore1.html?code=' + encodeURIComponent(category.code);
        link.textContent = category.name + '门类';
        crumbs[2].appendChild(link);
        crumbs[3].textContent = group.name;
        crumbs[crumbs.length - 1].textContent = name + '专业';
      }
      if (!data) main.querySelectorAll('.col-xl-9 .card-text').forEach(body => {
        const empty = document.createElement('p'); empty.textContent = '无资料'; body.replaceChildren(empty);
      });
    }
    {
      const detailColumn = main.querySelector('.col-xl-9 .row.gy-5');
      const divider = detailColumn?.querySelector('.login-divider');
      if (sessionStorage.getItem('niceCareerUser')) {
        main.querySelectorAll('.login-divider').forEach(node => node.style.setProperty('display', 'none', 'important'));
      } else if (detailColumn) {
        const firstCard = detailColumn.querySelector('#intro') || detailColumn.querySelector('.card');
        const gatedDivider = divider || document.createElement('div');
        if (!divider) {
          gatedDivider.className = 'login-divider';
          gatedDivider.innerHTML = '<a class="link-secondary link-scale link-underline link-underline-opacity-0" href="login.html">立即注册登入以看更多<i class="bi bi-hand-index-thumb ms-1"></i></a>';
          firstCard?.after(gatedDivider);
        }
        detailColumn.querySelectorAll(':scope > .card').forEach(card => { if (card !== firstCard) card.style.display = 'none'; });
        detailColumn.querySelectorAll(':scope > .login-divider').forEach(node => { if (node !== gatedDivider) node.style.display = 'none'; });
        const target = location.pathname.split('/').pop() + location.search;
        gatedDivider.querySelector('a')?.setAttribute('href', 'login.html?next=' + encodeURIComponent(target));
      }
    }
    const pageHeaderTitle = main.querySelector('.page-header-title');
    const sliderTitle = main.querySelector('.explore-slider-title');
    if (pageHeaderTitle && sliderTitle) {
      const $sliderTitle = $(sliderTitle);
      let sliderShown = false;
      $sliderTitle.hide();
      const updateSliderTitle = () => {
        const rect = pageHeaderTitle.getBoundingClientRect();
        const visibleHeight = Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0));
        const shouldShow = visibleHeight <= rect.height * 0.5;
        if (shouldShow === sliderShown) return;
        sliderShown = shouldShow;
        $sliderTitle.stop(true, true)[shouldShow ? 'slideDown' : 'slideUp'](220);
      };
      updateSliderTitle();
      window.addEventListener('scroll', updateSliderTitle, { passive: true });
      window.addEventListener('resize', updateSliderTitle);
    }
    main.dataset.discCode = isCategory ? (code || '03') : (code || '030101K').slice(0, 2);
    const headerIP = main.querySelector('.page-header-IP');
    const headerImage = headerIP?.querySelector('img');
    if (headerImage) {
      const imageCode = code || data?.code;
      headerImage.onload = () => { headerIP.style.display = ''; };
      headerImage.onerror = () => { headerIP.style.display = 'none'; };
      headerImage.src = 'Content/img/explore/IP/' + encodeURIComponent(imageCode) + '.png';
    }
    document.title = (data?.name || (isCategory ? category.name : item.name)) + (isCategory ? '｜门类介绍' : '｜专业介绍');
  } catch (error) {
    console.error('介绍资料加载失败', error);
  }
})();
