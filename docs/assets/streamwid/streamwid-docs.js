/*
 * StreamWID documentation theme: shared behavior for every plugin wiki.
 * Keep this file identical in each repository (docs/assets/streamwid/).
 *
 * - Fills the fixed ad slots once and places one in-article ad per page view.
 *   The in-article ad is replaced only when the reader opens another page,
 *   never on a timer, so ad requests always follow a user action.
 * - Builds the "On this page" list when the site's own script does not
 *   (body[data-sw-toc="shared"]).
 * - Handles the mobile navigation backdrop.
 */
(() => {
  const CLIENT = 'ca-pub-8021810602774098';
  const SLOT_LEADERBOARD = '7434839058';
  const SLOT_RECTANGLE = '3359862673';
  const body = document.body;
  const content = document.getElementById('docContent');
  const sidebar = document.getElementById('sidebar');
  const toggle = document.getElementById('sidebarToggle');
  const backdrop = document.getElementById('sidebarBackdrop');
  const toc = document.getElementById('pageToc');
  const skipAds = (body.dataset.swNoAds || '').split(',').map(value => value.trim()).filter(Boolean);
  const route = () => (location.hash.slice(1).split('/')[0] || 'overview');

  function adUnit(slot, format) {
    const ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    ins.dataset.adClient = CLIENT;
    ins.dataset.adSlot = slot;
    ins.dataset.adFormat = format;
    ins.dataset.fullWidthResponsive = 'true';
    return ins;
  }
  function request(ins) {
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (error) { ins.closest('.sw-ad')?.remove(); }
  }

  // Fixed slots in the page shell: filled once per visit.
  document.querySelectorAll('[data-sw-ad]').forEach(holder => {
    // Slots hidden at this screen size (rail ad on narrow screens, bottom ad
    // on wide ones) are never requested.
    if (holder.getClientRects().length === 0) return;
    const ins = adUnit(holder.dataset.swAd === 'side' ? SLOT_RECTANGLE : SLOT_LEADERBOARD, holder.dataset.swAd === 'side' ? 'rectangle' : 'auto');
    holder.append(ins);
    request(ins);
  });

  // One in-article ad per page view, before the second section (or after the
  // introduction on shorter pages). Interactive tools are left without one.
  let adRoute = '';
  function placeInlineAd() {
    const current = route();
    if (!content || current === adRoute) return;
    content.querySelectorAll('.sw-ad--inline').forEach(node => node.remove());
    adRoute = current;
    if (skipAds.includes(current) || content.textContent.trim().length < 900) return;
    const headings = content.querySelectorAll(':scope > h2');
    const anchor = headings[1] || headings[0]?.nextElementSibling?.nextElementSibling || null;
    if (!anchor) return;
    const holder = document.createElement('aside');
    holder.className = 'sw-ad sw-ad--inline';
    holder.setAttribute('aria-label', 'Advertisement');
    const ins = adUnit(SLOT_LEADERBOARD, 'auto');
    holder.append(ins);
    anchor.before(holder);
    request(ins);
  }

  // "On this page" for sites whose own script does not build it.
  function buildToc() {
    if (!toc || body.dataset.swToc !== 'shared' || !content) return;
    const headings = [...content.querySelectorAll(':scope > h2, :scope > h3')];
    toc.replaceChildren(...headings.map((heading, index) => {
      heading.id ||= heading.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `section-${index}`;
      const link = document.createElement('a');
      link.href = '#' + route();
      link.dataset.level = heading.tagName.slice(1);
      link.textContent = heading.textContent;
      link.addEventListener('click', event => { event.preventDefault(); heading.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      return link;
    }));
  }

  if (content) {
    let timer;
    new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => { buildToc(); placeInlineAd(); }, 60);
    }).observe(content, { childList: true });
  }

  // Mobile navigation backdrop.
  if (sidebar && backdrop) {
    const sync = () => { backdrop.hidden = !sidebar.classList.contains('is-open'); };
    new MutationObserver(sync).observe(sidebar, { attributes: true, attributeFilter: ['class'] });
    backdrop.addEventListener('click', () => { sidebar.classList.remove('is-open'); toggle?.setAttribute('aria-expanded', 'false'); });
    sidebar.addEventListener('click', event => {
      if (event.target.closest('.nav__link') && matchMedia('(max-width: 900px)').matches) {
        sidebar.classList.remove('is-open');
        toggle?.setAttribute('aria-expanded', 'false');
      }
    });
    sync();
  }

  // Close the plugin switcher when clicking elsewhere.
  document.addEventListener('click', event => {
    document.querySelectorAll('.sw-switcher[open]').forEach(menu => { if (!menu.contains(event.target)) menu.removeAttribute('open'); });
  });
})();
