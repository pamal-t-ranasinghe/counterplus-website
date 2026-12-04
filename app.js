(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');
  $('#year').textContent = new Date().getFullYear();

  // header shadow and mobile menu
  const nav = $('#nav'), burger = $('#burger'), links = $('#links');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const menu = open => { links.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => menu(!links.classList.contains('open')));
  links.addEventListener('click', e => { if (e.target.tagName === 'A') menu(false); });

  // appear on scroll, with a small stagger for neighbours
  const seen = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target, i = [...el.parentElement.children].indexOf(el);
    el.style.transitionDelay = calm ? '0ms' : Math.min(i, 5) * 70 + 'ms';
    el.classList.add('in'); seen.unobserve(el);
    const num = el.querySelector('[data-count]');
    if (num) count(num);
  }), { threshold: 0.12 });
  $$('.reveal').forEach(el => seen.observe(el));

  function count(el) {
    const to = +el.dataset.count;
    if (calm || !to) return;
    const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '', start = performance.now();
    const tick = now => {
      const t = Math.min(1, (now - start) / 1100);
      el.textContent = pre + Math.round(to * (1 - Math.pow(1 - t, 3))) + suf;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // the hero window leans gently towards the mouse
  const stage = $('#stage'), win = stage.querySelector('.main-window');
  if (!calm && matchMedia('(pointer: fine)').matches) {
    stage.addEventListener('mousemove', e => {
      const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      win.style.transform = `rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
    });
    stage.addEventListener('mouseleave', () => { win.style.transform = ''; });
  }

  // reading progress, back-to-top, and the menu entry of the section on screen
  const progress = $('#progress'), up = $('#up');
  const progressNow = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    up.classList.toggle('show', scrollY > 700);
  };
  addEventListener('scroll', progressNow, { passive: true }); progressNow();
  const menuLinks = $$('.links a[href^="#"]:not(.btn)');
  const where = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) menuLinks.forEach(a => a.classList.toggle('here', a.getAttribute('href') === '#' + en.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => where.observe(s));

  // a soft light that follows the mouse over cards
  $$('.card, .shop, .edition').forEach(el => el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', e.clientX - r.left + 'px');
    el.style.setProperty('--my', e.clientY - r.top + 'px');
  }));

  // before / after: flips by itself once when first seen, then by the buttons
  const mess = $('#mess'), sw = $$('.switch button');
  let chosen = false;
  const flip = state => {
    mess.classList.toggle('after', state === 'after');
    mess.classList.toggle('before', state !== 'after');
    sw.forEach(b => b.setAttribute('aria-pressed', b.dataset.state === state));
    $('.switch').classList.toggle('on', state === 'after');
  };
  sw.forEach(b => b.addEventListener('click', () => { chosen = true; flip(b.dataset.state); }));
  const once = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) return;
    once.disconnect();
    setTimeout(() => { if (!chosen) flip('after'); }, 2200);
  }, { threshold: 0.6 });
  once.observe(mess);

  // the little sale that plays while it is on screen
  const items = [['Basmati Rice 5kg', 1950], ['White Sugar 1kg', 270], ['Ceylon Tea 400g', 760], ['Coconut Oil 1L', 820]];
  const rupees = v => 'Rs. ' + v.toLocaleString('en-LK', { minimumFractionDigits: 2 });
  const lines = $('#lines'), total = $('#total'), ticket = $('#ticket'), save = $('#save'), stock = $('#stock'), meter = $('#meter'), bars = $('#bars'), steps = $$('#flow li');
  let run = 0;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const step = i => steps.forEach((s, n) => s.classList.toggle('on', n === i));
  function reset() {
    lines.innerHTML = ''; total.textContent = rupees(0); ticket.classList.remove('out'); save.classList.remove('press');
    stock.textContent = '24'; meter.style.width = '80%'; bars.lastElementChild.style.setProperty('--h', '62%'); step(-1);
  }
  function addLine(name, price) {
    const li = document.createElement('li');
    li.innerHTML = `<span>${name}</span><b>${price.toLocaleString('en-LK')}.00</b>`;
    lines.append(li);
  }
  async function play(mine) {
    while (mine === run) {
      reset(); await wait(600); step(0);
      let sum = 0;
      for (const [name, price] of items) {
        if (mine !== run) return;
        addLine(name, price); sum += price; total.textContent = rupees(sum); await wait(750);
      }
      if (mine !== run) return;
      step(1); save.classList.add('press'); await wait(350); ticket.classList.add('out'); await wait(1300);
      step(2); stock.textContent = '23'; meter.style.width = '76%'; bars.lastElementChild.style.setProperty('--h', '92%'); await wait(3200);
    }
  }
  if (calm) { items.forEach(i => addLine(...i)); total.textContent = rupees(items.reduce((a, i) => a + i[1], 0)); ticket.classList.add('out'); }
  else new IntersectionObserver(([en]) => { run++; if (en.isIntersecting) play(run); }, { threshold: 0.35 }).observe($('#scene'));

  // endless feature strip
  const track = $('#track');
  track.innerHTML += track.innerHTML;

  // screenshot tour
  const tabs = $$('#tabs button'), img = $('#vImg');
  let current = 0, timer;
  function show(i) {
    current = i;
    const b = tabs[i];
    tabs.forEach(t => t.setAttribute('aria-selected', t === b));
    img.classList.add('fade');
    setTimeout(() => {
      img.src = `assets/${b.dataset.img}.webp`;
      img.alt = `CounterPlus ${b.dataset.title} screen`;
      $('#vTitle').textContent = b.dataset.title;
      $('#vText').textContent = b.dataset.text;
      img.classList.remove('fade');
    }, calm ? 0 : 180);
    const row = b.parentElement;
    row.scrollTo({ left: b.offsetLeft - row.clientWidth / 2 + b.clientWidth / 2, behavior: calm ? 'auto' : 'smooth' });
  }
  const stop = () => { clearInterval(timer); timer = null; };
  tabs.forEach((b, i) => b.addEventListener('click', () => { stop(); show(i); }));
  if (!calm) new IntersectionObserver(([en]) => {                       // plays by itself while in view, until a tab is chosen
    if (en.isIntersecting && timer !== false) { clearInterval(timer); timer = setInterval(() => show((current + 1) % tabs.length), 4500); }
    else clearInterval(timer);
  }, { threshold: 0.4 }).observe($('.viewer'));
  $('#tabs').addEventListener('pointerdown', () => { stop(); timer = false; });

  // enlarge a picture
  const box = $('#lightbox'), big = $('#lbImg');
  const enlarge = source => { big.src = source.src; big.alt = source.alt; box.showModal(); };
  $('#zoom').addEventListener('click', () => { stop(); timer = false; enlarge(img); });
  $$('.shots-row img').forEach(i => i.addEventListener('click', () => enlarge(i)));
  box.addEventListener('click', e => { if (e.target === box || e.target.id === 'lbClose') box.close(); });

  // comparison table: [feature, Lite, Basic, Standard, Pro]
  const groups = {
    'Billing': [
      ['Billing with barcode scanning', 1, 1, 1, 1], ['Receipt printing with your logo, cash drawer', 1, 1, 1, 1], ['Bill discount', 1, 1, 1, 1],
      ['Sinhala and Tamil item names', 1, 1, 1, 1], ['Bill history, reprint and cancel', 1, 1, 1, 1], ['Split payments (cash + card)', 0, 1, 1, 1],
      ['Returns', 0, 1, 1, 1], ['Sell on credit', 0, 0, 1, 1], ['Wholesale prices and quotations', 0, 0, 1, 1], ['Gift bills', 0, 0, 0, 1], ['Automatic discount rules', 0, 0, 0, 1]],
    'Stock and counter': [
      ['Price list with market price', 1, 1, 1, 1], ['Stock quantities and low-stock alerts', 0, 1, 1, 1], ['Categories, stock sheet and stock count', 0, 1, 1, 1],
      ['Counter opening and closing', 0, 1, 1, 1], ['Barcode label printing', 0, 1, 1, 1], ['Batches and best-before dates', 0, 0, 0, 1]],
    'Business': [
      ['Customers and credit payments', 0, 0, 1, 1], ['Suppliers, purchasing and balances', 0, 0, 1, 1], ['Expenses and cash book', 0, 0, 1, 1],
      ['Customer display screen', 0, 0, 1, 1], ['Day sales total', 1, 1, 1, 1], ['Sales, stock, customer and supplier reports', 0, 0, 1, 1], ['Profit and profit reports', 0, 0, 0, 1], ['Export lists to Excel', 1, 1, 1, 1]],
    'Users and data': [
      ['Admin and Cashier logins', 0, 1, 1, 1], ['Custom roles and admin approvals', 0, 0, 0, 1], ['Activity log', 0, 0, 0, 1],
      ['Several counters on a shared server', 0, 0, 0, 1], ['Backup, restore and updates', 1, 1, 1, 1]]
  };
  const body = $('#table tbody');
  const mark = v => v ? '<span class="yes" role="img" aria-label="Included">&#10003;</span>' : '<span class="no" role="img" aria-label="Not included">&ndash;</span>';
  body.innerHTML = Object.entries(groups).map(([g, rows]) =>
    `<tr class="group"><th colspan="5">${g}</th></tr>` + rows.map(r =>
      `<tr class="${r.slice(1).every(Boolean) ? 'same' : ''}"><td>${r[0]}</td>${r.slice(1).map(v => `<td>${mark(v)}</td>`).join('')}</tr>`).join('')).join('');
  $('#onlyDiff').addEventListener('change', e => body.classList.toggle('diff', e.target.checked));

  // contact: opens WhatsApp or the e-mail program with the message written; nothing is sent by the page itself
  const c = window.CONTACT || {};
  $('#cPhone').textContent = c.phone || 'Add your number in config.js';
  $('#cEmail').textContent = c.email || 'Add your address in config.js';
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target), note = $('#formNote');
    if (!f.get('name').trim() || !f.get('phone').trim()) { note.textContent = 'Please type your name and phone number.'; return; }
    const msg = `CounterPlus demo request\nName: ${f.get('name')}\nShop: ${f.get('shop')}\nPhone: ${f.get('phone')}\nEdition: ${f.get('edition')}`;
    if (c.phone) { open(`https://wa.me/${c.phone.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener'); note.textContent = 'WhatsApp is opening with your message. Press send there.'; }
    else if (c.email) { location.href = `mailto:${c.email}?subject=${encodeURIComponent('CounterPlus demo request')}&body=${encodeURIComponent(msg)}`; note.textContent = 'Your e-mail program is opening. Press send there.'; }
    else note.textContent = 'This form is not connected yet: add a phone number or e-mail address in config.js.';
  });
})();
