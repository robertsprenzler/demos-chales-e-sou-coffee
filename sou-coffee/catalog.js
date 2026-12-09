const filterGroup = document.querySelector('.filters');
if (filterGroup) {
  const filters = [...filterGroup.querySelectorAll('[data-filter]')];
  const products = [...document.querySelectorAll('article[data-format]')];
  const count = document.querySelector('#product-count');
  for (const filter of filters) {
    filter.addEventListener('click', () => {
      const format = filter.dataset.filter;
      let visible = 0;
      for (const product of products) {
        product.hidden = format !== 'todos' && product.dataset.format !== format;
        if (!product.hidden) visible++;
      }
      for (const option of filters) option.setAttribute('aria-pressed', String(option === filter));
      count.textContent = visible + (visible === 1 ? ' produto' : ' produtos');
    });
  }
}
