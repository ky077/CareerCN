(async function () {
  const code = new URLSearchParams(location.search).get('code');
  const isCategory = location.pathname.endsWith('explore1.html');
  const main = document.querySelector('main');
  if (!main) return;
  const template = isCategory ? 'category-details.json' : 'major-details.json';
  const details = isCategory && (!code || code === '03') ? template
    : !isCategory && (!code || code === '030101K') ? template
    : !isCategory && code === '050201' ? 'major-050201.json' : null;
  const read = async file => {
    const response = await fetch('Content/json/' + file);
    if (!response.ok) throw Error('load');
    return response.json();
  };
  try {
    const [data, catalog] = await Promise.all([read(details || template), details ? Promise.resolve(null) : read('categories.json')]);
    const content = new DOMParser().parseFromString('<main>' + data.html + '</main>', 'text/html').querySelector('main');
    let category, group, item;
    if (!details) {
      if (isCategory) category = (catalog.data || []).find(entry => entry.code === code);
      else for (const entry of catalog.data || []) for (const major of entry.majors || []) {
        const match = (major.items || []).find(value => value.code === code);
        if (match) { category = entry; group = major; item = match; }
      }
      if (!category || (!isCategory && !item)) throw Error('missing');
      const name = isCategory ? category.name : item.name;
      content.querySelectorAll('.page-header .card-label, .explore-slider-title .card-label').forEach(node => node.textContent = name);
      content.querySelectorAll('.page-header .card-code, .explore-slider-title .card-code').forEach(node => node.textContent = code);
      const crumbs = content.querySelectorAll('.breadcrumb-item');
      if (isCategory) crumbs[crumbs.length - 1].textContent = name + '门类';
      else {
        crumbs[2].innerHTML = '<a href="explore1.html?code=' + encodeURIComponent(category.code) + '"></a>';
        crumbs[2].querySelector('a').textContent = category.name + '门类';
        crumbs[3].textContent = group.name;
        crumbs[crumbs.length - 1].textContent = name + '专业';
      }
      content.querySelectorAll('.col-xl-9 .card-text').forEach(node => {
        node.replaceChildren();
        const empty = document.createElement('p');
        empty.textContent = '无资料';
        node.appendChild(empty);
      });
      if (isCategory) content.querySelectorAll('.login-divider').forEach(node => node.remove());
    }
    main.innerHTML = content.innerHTML;
    if (!isCategory) {
      const detailColumn = main.querySelector('.col-xl-9 .row.gy-5');
      const divider = detailColumn?.querySelector('.login-divider');
      if (sessionStorage.getItem('niceCareerUser')) {
        main.querySelectorAll('.login-divider').forEach(node => { node.style.setProperty('display', 'none', 'important'); });
      } else if (detailColumn) {
        const firstCard = detailColumn.querySelector('#intro') || detailColumn.querySelector('.card');
        const gatedDivider = divider || document.createElement('div');
        if (!divider) {
          gatedDivider.className = 'login-divider';
          gatedDivider.innerHTML = '<a class="link-secondary link-scale link-underline link-underline-opacity-0" href="login.html">立即注册登入以看更多<i class="bi bi-hand-index-thumb ms-1"></i></a>';
          firstCard?.after(gatedDivider);
        }
        detailColumn.querySelectorAll(':scope > .card').forEach(card => {
          if (card !== firstCard) card.style.display = 'none';
        });
        detailColumn.querySelectorAll(':scope > .login-divider').forEach(node => {
          if (node !== gatedDivider) node.style.display = 'none';
        });
        const target = location.pathname.split('/').pop() + location.search;
        gatedDivider.querySelector('a')?.setAttribute('href', 'login.html?next=' + encodeURIComponent(target));
      }
    }
    const pageHeader = main.querySelector('.page-header');
    const sliderTitle = main.querySelector('.explore-slider-title');
    if (pageHeader && sliderTitle) {
      sliderTitle.style.display = 'none';
      const updateSliderTitle = () => {
        if (pageHeader.getBoundingClientRect().bottom <= 0) sliderTitle.style.removeProperty('display');
        else sliderTitle.style.display = 'none';
      };
      updateSliderTitle();
      window.addEventListener('scroll', updateSliderTitle, { passive: true });
      window.addEventListener('resize', updateSliderTitle);
    }
    main.dataset.discCode = isCategory ? (code || '03') : (code || '030101K').slice(0, 2);
    document.title = (details ? data.name : isCategory ? category.name : item.name) + (isCategory ? '｜门类介绍' : '｜专业介绍');
  } catch {
    main.innerHTML = '<div class="container-xl py-5" role="alert">资料加载失败。<button class="btn btn-link" type="button" onclick="location.reload()">重试</button></div>';
  }
})();
