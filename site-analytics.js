(() => {
  const page = new URL(location.href);
  if (!['kamvceskoslovensku.sk', 'www.kamvceskoslovensku.sk'].includes(page.hostname)) return;

  // Keep the content path and campaign fields. Search text, auth callbacks,
  // and fragments are not needed for traffic reports.
  const trackedPage = new URL(page.pathname, 'https://www.kamvceskoslovensku.sk');
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
    const value = page.searchParams.get(key);
    if (value && /^[a-z0-9_-]{1,80}$/i.test(value)) trackedPage.searchParams.set(key, value);
  }

  const pixel = new URL('https://tracker.metricool.com/c3po.jpg');
  pixel.search = new URLSearchParams({
    hash: '1328168d4d73dda3b9f8e15b54059a21',
    u: trackedPage.href,
    bw: window.innerWidth,
    bh: window.innerHeight,
  });
  if (document.referrer) {
    const referrer = new URL(document.referrer);
    if (referrer.origin !== page.origin && referrer.origin !== trackedPage.origin) {
      pixel.searchParams.set('ref', referrer.origin);
    }
  }
  const image = new Image();
  image.referrerPolicy = 'no-referrer';
  image.src = pixel.href;
})();
