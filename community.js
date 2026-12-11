import { collection, connect, mediaFigure, node, photoTypes, slots, statusLabel, videoTypes } from './community-api.js';

const byId = id => document.getElementById(id);
const login = byId('community-login');
const form = byId('community-form');
const logout = byId('community-logout');
const message = byId('community-message');
const gallery = byId('galeria');
const mine = byId('community-mine');
const winner = byId('community-winner');
let accessKey = 'kamv_access_token';
let refreshKey = 'kamv_refresh_token';
let access = '', user, draft, api, revises, galleryOffset = 0;
const report = text => { message.textContent = text; };

async function session(data) {
  access = data.access_token;
  localStorage.setItem(accessKey, access);
  localStorage.setItem(refreshKey, data.refresh_token);
}
function clearSession() {
  access = '';
  user = undefined;
  localStorage.removeItem(accessKey);
  localStorage.removeItem(refreshKey);
}
async function identify() {
  if (!access) return;
  try {
    user = await (await api.request('/auth/v1/user')).json();
  } catch (error) {
    if (error.status !== 401 && error.status !== 403) throw error;
    const refresh = localStorage.getItem(refreshKey);
    access = '';
    if (!refresh) return clearSession();
    try {
      await session(await (await api.json('/auth/v1/token?grant_type=refresh_token', { refresh_token: refresh })).json());
      user = await (await api.request('/auth/v1/user')).json();
    } catch (failure) {
      if (![400, 401, 403].includes(failure.status)) throw failure;
      clearSession();
    }
  }
  if (user?.is_anonymous) clearSession();
}

for (const link of document.querySelectorAll('[data-upload]')) {
  link.addEventListener('click', () => {
    const field = user ? form.elements[link.dataset.upload] : login.elements.email;
    if (!field.closest('[hidden]')) requestAnimationFrame(() => field.focus({ preventScroll: true }));
  });
}

async function loadMine() {
  const list = byId('community-posts');
  const response = await api.request(collection + '?user_id=eq.' + user.id + '&order=created_at.desc&limit=50');
  const posts = await response.json();
  list.replaceChildren();
  if (!posts.length) list.append(node('p', 'Zatiaľ nemáš žiadne príspevky.'));
  for (const post of posts) {
    const card = node('article');
    card.append(node('h3', post.place), node('p', statusLabel[post.status]));
    if (post.reason) card.append(node('p', post.reason, { className: 'community-description' }));
    if (post.status === 'returned' || post.status === 'draft') {
      card.append(node('button', post.status === 'returned' ? 'Prepracovať zážitok' : 'Použiť údaje konceptu', { onclick: () => {
        revises = post.status === 'returned' ? post.id : undefined;
        for (const field of ['place', 'country', 'author', 'description']) form.elements[field].value = post[field];
        form.elements.publish_consent.checked = false;
        form.elements.promotion_consent.checked = false;
        form.scrollIntoView();
        form.elements.place.focus();
      }}));
    }
    list.append(card);
  }
}

async function vote(button, post, photo) {
  button.disabled = true;
  try {
    await api.rpc('vote', { post_id: post.id, photo });
    button.textContent = 'Hlas uložený';
    for (const other of gallery.querySelectorAll('[data-vote]')) other.disabled = true;
    gallery.dataset.voted = 'true';
  } catch (error) {
    button.disabled = false;
    const line = node('p', error.message, { role: 'status' });
    button.after(line);
  }
}

async function loadGallery() {
  const posts = await api.rpc('gallery', { page_offset: galleryOffset });
  if (!galleryOffset) gallery.replaceChildren();
  if (!posts.length && !galleryOffset) {
    gallery.append(node('p', 'Hlasovanie sa začne, keď bude v galérii schválená fotografia.'));
  } else if (!galleryOffset && !user) {
    const prompt = node('p');
    const signIn = node('a', 'Prihlásiť sa a hlasovať', { href: '#pridat' });
    prompt.append(signIn);
    gallery.append(prompt);
  }
  const cards = await Promise.all(posts.map(async post => {
    const card = node('article');
    card.append(node('h3', post.place), node('p', post.country + ' · ' + post.author),
      node('p', post.description, { className: 'community-description' }));
    const figures = await Promise.all(slots(post).map(async media => {
      const figure = await mediaFigure(api, media, post);
      if (user && media.photo) {
        const button = node('button', 'Hlasovať za fotografiu ' + media.photo, {
          disabled: gallery.dataset.voted === 'true',
          onclick: event => vote(event.currentTarget, post, media.photo)
        });
        button.dataset.vote = '';
        figure.append(button);
      }
      return figure;
    }));
    card.append(...figures);
    return card;
  }));
  gallery.append(...cards);
  galleryOffset += posts.length;
  if (posts.length === 20) {
    const more = node('button', 'Ďalšie zážitky', { onclick: async () => {
      more.disabled = true;
      try {
        await loadGallery();
        more.remove();
      } catch {
        more.textContent = 'Načítanie zlyhalo. Skús znova.';
        more.disabled = false;
      }
    }});
    gallery.append(more);
  }
}

async function loadWinner() {
  const results = await api.rpc('results');
  const result = results.find(item => item.confirmed_at);
  if (!result) {
    winner.textContent = 'Zatiaľ nemáme potvrdeného víťaza.';
    return;
  }
  const post = { place: result.place };
  winner.replaceChildren(node('h3', result.place), node('p', result.author + ' · ' + result.votes + ' hlasov'),
    await mediaFigure(api, { bucket: 'community-photos', path: result.post_id + '/' + result.photo, photo: result.photo }, post));
}

function videoLength(file) {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const url = URL.createObjectURL(file);
    function finish(callback, value) {
      clearTimeout(timeout);
      video.removeAttribute('src');
      URL.revokeObjectURL(url);
      callback(value);
    }
    const unsupported = () => finish(resolve, undefined);
    const timeout = setTimeout(unsupported, 4000);
    video.onloadedmetadata = () => {
      if (Number.isFinite(video.duration) && video.duration > 60) {
        finish(reject, Error('Video môže mať najviac 60 sekúnd.'));
      } else {
        finish(resolve);
      }
    };
    video.onerror = unsupported;
    video.preload = 'metadata';
    video.src = url;
  });
}

form.onsubmit = async event => {
  event.preventDefault();
  if (!user) return;
  const fields = form.elements;
  const submit = form.querySelector('button[type="submit"]');
  const photos = [...fields.photos.files];
  const video = fields.video.files[0];
  const files = [...photos, ...(video ? [video] : [])];
  const data = Object.fromEntries(['place', 'country', 'author', 'description'].map(name => [name, fields[name].value.trim()]));
  Object.assign(data, { photo_count: photos.length, has_video: Boolean(video),
    publish_consent: fields.publish_consent.checked, promotion_consent: fields.promotion_consent.checked, revises });
  submit.disabled = true;
  logout.disabled = true;
  try {
    if (!files.length) throw Error('Pridaj fotografiu alebo video.');
    if (photos.length > 5 || photos.some(file => !photoTypes.includes(file.type) || !file.size || file.size > 10_000_000)) {
      throw Error('Vyber najviac päť fotografií JPG, PNG alebo WebP do 10 MB.');
    }
    if (video && (!videoTypes.includes(video.type) || !video.size || video.size > 50_000_000)) {
      throw Error('Vyber video MP4, MOV alebo WebM do 50 MB.');
    }
    if (video) await videoLength(video);
    const key = JSON.stringify(data);
    if (!draft || draft.key !== key || files.some((file, index) => file !== draft.files[index])) {
      const response = await api.json(collection, data, { Prefer: 'return=representation' });
      const [post] = await response.json();
      draft = { post, files, key, uploaded: new Set() };
    }
    const uploadSlots = slots(draft.post);
    for (const [index, media] of uploadSlots.entries()) {
      if (draft.uploaded.has(index)) continue;
      report('Nahrávam súbor ' + (index + 1) + ' z ' + files.length + '…');
      try {
        await api.upload(media, files[index]);
      } catch (error) {
        if (error.status !== 409 && !/already exists|duplicate/i.test(error.message)) throw error;
      }
      draft.uploaded.add(index);
    }
    report('Overujem súbory a odosielam príspevok…');
    await api.submit(draft.post.id);
    draft = revises = undefined;
    form.reset();
    report('Zážitok bol odoslaný a čaká na schválenie.');
    await loadMine().catch(() => {});
  } catch (error) {
    report(error.message);
  } finally {
    submit.disabled = false;
    logout.disabled = false;
  }
};

login.onsubmit = async event => {
  event.preventDefault();
  const buttons = [...login.querySelectorAll('button')];
  for (const button of buttons) button.disabled = true;
  try {
    const redirect = location.origin + location.pathname;
    await api.json('/auth/v1/otp?redirect_to=' + encodeURIComponent(redirect), {
      email: login.elements.email.value.trim(), create_user: event.submitter?.value === 'register'
    });
    report('Skontroluj e-mail. Ak je požiadavka platná, príde odkaz na prihlásenie.');
  } catch (error) {
    report(error.message);
  } finally {
    for (const button of buttons) button.disabled = false;
  }
};
logout.onclick = async () => {
  logout.disabled = true;
  try {
    await api.request('/auth/v1/logout?scope=local', { method: 'POST' });
  } catch {
    // Remove the local session even if the request fails.
  }
  clearSession();
  location.reload();
};

if (location.pathname.startsWith('/app/')) byId('community-home').href = '/app/';
try {
  api = await connect(() => access);
  report('');
  if (new URL(api.url).hostname !== 'ijctkszgvhinoubtbyfb.supabase.co') {
    accessKey += ':' + api.url;
    refreshKey += ':' + api.url;
  }
  const fragment = new URLSearchParams(location.hash.slice(1));
  if (['magiclink', 'signup'].includes(fragment.get('type')) &&
      fragment.has('access_token') && fragment.has('refresh_token')) {
    await session(Object.fromEntries(fragment));
    history.replaceState(null, '', location.pathname + '#pridat');
  } else if (fragment.has('error')) {
    report('Odkaz už vypršal alebo je neplatný. Vyžiadaj si nový.');
    history.replaceState(null, '', location.pathname + '#pridat');
  }
  access = localStorage.getItem(accessKey) || '';
  await identify();
  login.hidden = Boolean(user);
  logout.hidden = form.hidden = mine.hidden = !user;
  const results = await Promise.allSettled([loadGallery(), loadWinner(), ...(user ? [loadMine()] : [])]);
  if (results[0].status === 'rejected') gallery.textContent = 'Galériu sa nepodarilo načítať.';
  if (results[1].status === 'rejected') winner.textContent = 'Výsledok sa nepodarilo načítať.';
  if (results[2]?.status === 'rejected') byId('community-posts').textContent = 'Príspevky sa nepodarilo načítať.';
} catch (error) {
  login.hidden = true;
  gallery.textContent = 'Galériu sa nepodarilo načítať.';
  report(error.message);
}
