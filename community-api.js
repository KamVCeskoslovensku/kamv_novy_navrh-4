export const collection = '/rest/v1/community_posts';
export const photoTypes = ['image/jpeg', 'image/png', 'image/webp'];
export const videoTypes = ['video/mp4', 'video/quicktime', 'video/webm'];
export const slots = post => [
  ...Array.from({ length: post.photo_count }, (_, index) => ({
    bucket: 'community-photos', path: post.id + '/' + (index + 1), photo: index + 1
  })),
  ...(post.has_video ? [{ bucket: 'community-videos', path: post.id + '/video' }] : [])
];
export const statusLabel = { draft: 'Rozpracovaný', pending: 'Čaká na schválenie',
  approved: 'Zverejnený', rejected: 'Zamietnutý', returned: 'Vrátený na prepracovanie' };

export function formatVotingWeek(week, language = 'sk') {
  const format = new Intl.DateTimeFormat(language, {
    day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC'
  });
  const firstDay = new Date(week + 'T00:00:00Z');
  const lastDay = new Date(firstDay);
  lastDay.setUTCDate(firstDay.getUTCDate() + 6);
  return format.formatRange(firstDay, lastDay);
}

export const node = (tag, text, props = {}) => Object.assign(document.createElement(tag),
  { ...(text === undefined ? {} : { textContent: text }), ...props });

function requestDeadline() {
  if (typeof AbortSignal.timeout === 'function') return AbortSignal.timeout(15_000);
  const controller = new AbortController();
  setTimeout(() => controller.abort(), 15_000);
  return controller.signal;
}

async function checked(response) {
  if (response.ok) return response;
  const detail = await response.json().catch(() => ({}));
  const error = Error(detail.message || detail.msg || 'Požiadavka zlyhala (' + response.status + ').');
  error.status = response.status;
  throw error;
}

export async function readConfig() {
  // This stable preview address belongs to the test branch. Use its public
  // database key even when Vercel does not expose the build environment.
  if (location.hostname === 'kamvnovynavrh-4-git-test-turisticka-komunita-slavkovskypal-6740.vercel.app') {
    return {
      url: 'https://kybpriwidaepnhmpefsm.supabase.co',
      key: 'sb_publishable_yUhd9HXq7PFf_DNIy5H-Kw_z4IVgNcG',
      owner: '4e51fb62-8f97-45f9-ae09-d5935b41edee'
    };
  }
  const response = await checked(await fetch('/api/community-config', { cache: 'no-store', signal: requestDeadline() }));
  return response.json();
}

export function sessionKeys(url) {
  const suffix = new URL(url).hostname === 'ijctkszgvhinoubtbyfb.supabase.co' ? '' : ':' + url;
  return { access: 'kamv_access_token' + suffix, refresh: 'kamv_refresh_token' + suffix };
}

export async function restoreSession({ url, key }) {
  const keys = sessionKeys(url);
  const read = async () => {
    let access = localStorage.getItem(keys.access);
    const refresh = localStorage.getItem(keys.refresh);
    if (!access && !refresh) return;
    const getUser = async () => {
      const response = await fetch(url + '/auth/v1/user', {
        headers: { apikey: key, Authorization: 'Bearer ' + access }, signal: requestDeadline(),
      });
      if ([401, 403].includes(response.status)) return;
      return (await checked(response)).json();
    };
    let user = access ? await getUser() : undefined;
    if (!user && refresh) {
      const response = await fetch(url + '/auth/v1/token?grant_type=refresh_token', {
        method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refresh }), signal: requestDeadline(),
      });
      if (![400, 401, 403].includes(response.status)) {
        const session = await (await checked(response)).json();
        if (localStorage.getItem(keys.refresh) !== refresh) return;
        access = session.access_token;
        localStorage.setItem(keys.access, access);
        localStorage.setItem(keys.refresh, session.refresh_token);
        user = session.user ?? await getUser();
        if (user && !user.is_anonymous) return { access, user };
        if (localStorage.getItem(keys.access) === access) {
          localStorage.removeItem(keys.access);
          localStorage.removeItem(keys.refresh);
        }
        return;
      }
    }
    if (user && !user.is_anonymous) return { access, user };
    if (localStorage.getItem(keys.access) === access && localStorage.getItem(keys.refresh) === refresh) {
      localStorage.removeItem(keys.access);
      localStorage.removeItem(keys.refresh);
    }
  };
  return navigator.locks ? navigator.locks.request(keys.refresh, read) : read();
}

export async function connect(token = () => '') {
  const { url, key, owner } = await readConfig();
  async function request(path, { signal = requestDeadline(), ...options } = {}) {
    const access = token();
    return checked(await fetch(url + path, { ...options, signal, headers: {
      apikey: key, ...(access ? { Authorization: 'Bearer ' + access } : {}),
      ...options.headers
    }}));
  }
  function json(path, data, headers) {
    return request(path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(data) });
  }
  async function signed(media, download = false) {
    const r = await json('/storage/v1/object/sign/' + media.bucket + '/' + media.path, { expiresIn: 1800 });
    const data = await r.json();
    return url + '/storage/v1' + data.signedURL + (download ? '&download=' + encodeURIComponent(download) : '');
  }
  return {
    url, owner, request, json, signed,
    restoreSession: () => restoreSession({ url, key }),
    rpc: async (name, args = {}) => {
      const r = await json('/rest/v1/rpc/community_' + name, args);
      return r.status === 204 ? undefined : r.json();
    },
    upload: (media, file) => request('/storage/v1/object/' + media.bucket + '/' + media.path, {
      method: 'POST', signal: null, headers: { 'Content-Type': file.type, 'x-upsert': 'false' }, body: file
    }),
    submit: async id => checked(await fetch('/api/community-submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token() },
      body: JSON.stringify({ id })
    }))
  };
}

export async function mediaFigure(api, media, post, download = false) {
  const figure = node('figure');
  try {
    const source = await api.signed(media);
    const display = media.photo
      ? node('img', undefined, { src: source, alt: post.place + ' – fotografia ' + media.photo, loading: 'lazy' })
      : node('video', undefined, { src: source, controls: true, playsInline: true, preload: 'metadata' });
    figure.append(display);
    if (download) figure.append(node('button', 'Stiahnuť originál', { type: 'button', onclick: async event => {
      const button = event.currentTarget;
      button.disabled = true;
      try {
        const response = await fetch(source, { method: 'HEAD' });
        const type = response.headers.get('content-type')?.split(';')[0];
        const extension = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp',
          'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm' }[type];
        const filename = media.path.replace('/', '-') + (extension ? '.' + extension : '');
        location.assign(await api.signed(media, filename));
      } catch {
        button.textContent = 'Stiahnutie zlyhalo. Skús znova.';
      } finally {
        button.disabled = false;
      }
    }}));
  } catch {
    figure.textContent = 'Súbor sa nepodarilo zobraziť.';
  }
  return figure;
}
