import { language, localizeCommunity, translate } from './community-language.js';
import { createSubmission } from './community-upload.js';
import { collection, connect, formatVotingWeek, mediaFigure, node, slots, statusLabel } from './community-api.js';

localizeCommunity();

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
let access = '', user, api, revises, galleryOffset = 0;
const report = (text, values) => { message.textContent = translate(text, values); };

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

const returnKey = 'kamv_community_signin_return';
let returnToGallery = false;
let scrollToGalleryAfterSignIn = false;

for (const link of document.querySelectorAll('[data-upload]')) {
  link.addEventListener('click', () => {
    returnToGallery = false;
    const field = user ? form.elements[link.dataset.upload] : login.elements.email;
    if (!field.closest('[hidden]')) requestAnimationFrame(() => field.focus({ preventScroll: true }));
  });
}

async function loadMine() {
  const list = byId('community-posts');
  const response = await api.request(collection + '?user_id=eq.' + user.id + '&order=created_at.desc&limit=50');
  const posts = await response.json();
  list.replaceChildren();
  if (!posts.length) list.append(node('p', translate('Zatiaľ nemáš žiadne príspevky.')));
  for (const post of posts) {
    const card = node('article');
    card.append(node('h3', post.place), node('p', translate(statusLabel[post.status])));
    if (post.reason) card.append(node('p', post.reason, { className: 'community-description' }));
    if (post.status === 'draft') {
      const feedback = node('p', '', { role: 'status' });
      const resume = node('button', translate('Odoslať koncept na schválenie'), {
        type: 'button',
        onclick: async () => {
          resume.disabled = true;
          feedback.textContent = translate('Overujem súbory a odosielam príspevok…');
          try {
            await api.submit(post.id);
            report('Zážitok bol odoslaný a čaká na schválenie.');
            await loadMine();
          } catch (error) {
            feedback.textContent = translate(error.message);
            resume.disabled = false;
          }
        }
      });
      card.append(resume, feedback);
    }
    if (post.status === 'returned' || post.status === 'draft') {
      card.append(node('button', translate(post.status === 'returned' ? 'Prepracovať zážitok' : 'Použiť údaje konceptu'), { onclick: () => {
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

const voteMessage = node('p', '', { role: 'status', hidden: true });
gallery.before(voteMessage);
let hasVoted = false;
let votePending = false;

function showVoteMessage(message) {
  voteMessage.textContent = translate(message);
  voteMessage.hidden = !message;
}

function refreshVoteButtons() {
  for (const button of gallery.querySelectorAll('[data-vote]')) {
    button.disabled = hasVoted || votePending;
  }
}

async function vote(button, post, photo) {
  if (hasVoted || votePending) return;
  votePending = true;
  refreshVoteButtons();
  try {
    await api.rpc('vote', { post_id: post.id, photo });
    hasVoted = true;
    button.textContent = translate('Hlas uložený');
    showVoteMessage('Ďakujeme. Tvoj hlas na tento týždeň je uložený.');
  } catch (error) {
    hasVoted = await api.rpc('vote_status').catch(() => false) === true;
    showVoteMessage(hasVoted ? 'Tento týždeň si už hlasoval/a.' : error.message);
  } finally {
    votePending = false;
    refreshVoteButtons();
  }
}

async function loadGallery() {
  const posts = await api.rpc('gallery', { page_offset: galleryOffset });
  if (!galleryOffset) gallery.replaceChildren();
  if (!posts.length && !galleryOffset) {
    gallery.append(node('p', translate('Hlasovanie sa začne, keď bude v galérii schválená fotografia.')));
  } else if (!galleryOffset && !user) {
    const prompt = node('p');
    const signIn = node('a', translate('Prihlásiť sa a hlasovať'), {
      href: '#pridat',
      onclick: () => {
        returnToGallery = true;
        requestAnimationFrame(() => login.elements.email.focus({ preventScroll: true }));
      }
    });
    prompt.append(signIn);
    gallery.append(prompt);
  }
  const cards = await Promise.all(posts.map(async post => {
    const card = node('article');
    card.append(node('h3', post.place), node('p', translate(post.country) + ' · ' + post.author),
      node('p', post.description, { className: 'community-description' }));
    const figures = await Promise.all(slots(post).map(async media => {
      const figure = await mediaFigure(api, media, post);
      if (user && media.photo) {
        const button = node('button', translate('Hlasovať za fotografiu {number}', { number: media.photo }), {
          disabled: hasVoted || votePending,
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
  refreshVoteButtons();
  galleryOffset += posts.length;
  if (posts.length === 20) {
    const more = node('button', translate('Ďalšie zážitky'), { onclick: async () => {
      more.disabled = true;
      try {
        await loadGallery();
        more.remove();
      } catch {
        more.textContent = translate('Načítanie zlyhalo. Skús znova.');
        more.disabled = false;
      }
    }});
    gallery.append(more);
  }
}

function showGalleryError() {
  const retry = node('button', translate('Skúsiť znova'), {
    type: 'button', onclick: () => location.reload()
  });
  gallery.replaceChildren(node('p', translate('Galériu sa nepodarilo načítať.'), { role: 'status' }), retry);
}

async function loadWinner() {
  const results = await api.rpc('results');
  const result = results.find(item => item.confirmed_at);
  if (!result) {
    winner.textContent = translate('Zatiaľ nemáme potvrdeného víťaza.');
    return;
  }
  const post = { place: result.place };
  winner.replaceChildren(node('h3', result.place), node('p', translate('Týždeň {date}', { date: formatVotingWeek(result.week, language) })),
    node('p', result.author + ' · ' + translate('Počet hlasov: {count}', { count: result.votes })),
    await mediaFigure(api, { bucket: 'community-photos', path: result.post_id + '/' + result.photo, photo: result.photo }, post));
}

const submitExperience = createSubmission();

form.onsubmit = async event => {
  event.preventDefault();
  if (!user) return;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  logout.disabled = true;
  try {
    await submitExperience(api, form.elements, report, revises);
    revises = undefined;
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
    if (returnToGallery) {
      localStorage.setItem(returnKey, String(Date.now()));
    } else {
      localStorage.removeItem(returnKey);
    }
    report('Skontroluj e-mail. Ak je požiadavka platná, príde odkaz na prihlásenie.');
  } catch (error) {
    const signingIn = event.submitter?.value !== 'register';
    if (error.status === 429) {
      report('Supabase dočasne obmedzil odosielanie e-mailov. Počkaj a potom si vyžiadaj jeden nový prihlasovací odkaz.');
    } else if (signingIn && /signups not allowed for otp/i.test(error.message)) {
      report('Ak tu hlasuješ prvýkrát, zvoľ Vytvoriť účet. Prihlásenie je pre existujúci účet.');
    } else {
      report(error.message);
    }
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
    const requestedAt = Number(localStorage.getItem(returnKey));
    localStorage.removeItem(returnKey);
    const age = Date.now() - requestedAt;
    scrollToGalleryAfterSignIn = requestedAt > 0 && age >= 0 && age <= 3_600_000;
    history.replaceState(null, '', location.pathname + location.search + (scrollToGalleryAfterSignIn ? '#galeria-sekcia' : '#pridat'));
  } else if (fragment.has('error')) {
    report('Odkaz už vypršal alebo je neplatný. Vyžiadaj si nový.');
    history.replaceState(null, '', location.pathname + location.search + '#pridat');
  }
  access = localStorage.getItem(accessKey) || '';
  await identify();
  if (user && user.id === api.owner) {
    byId('community-home').parentElement.append(node('a', translate('Administrácia komunity'), { href: '/admin/' }));
  }
  if (user) {
    hasVoted = await api.rpc('vote_status').catch(() => false) === true;
    if (hasVoted) showVoteMessage('Tento týždeň si už hlasoval/a.');
  }
  login.hidden = Boolean(user);
  logout.hidden = form.hidden = mine.hidden = !user;
  const results = await Promise.allSettled([loadGallery().catch(showGalleryError), loadWinner(), ...(user ? [loadMine()] : [])]);
  if (user && scrollToGalleryAfterSignIn) byId('galeria-sekcia').scrollIntoView();
  if (results[1].status === 'rejected') winner.textContent = translate('Výsledok sa nepodarilo načítať.');
  if (results[2]?.status === 'rejected') byId('community-posts').textContent = translate('Príspevky sa nepodarilo načítať.');
} catch (error) {
  login.hidden = true;
  showGalleryError();
  report(error.message);
}
