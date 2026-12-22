import { createSubmission } from '../community-upload.js';
import { collection, connect, formatVotingWeek, mediaFigure, node, slots, statusLabel } from '../community-api.js';

export function communityReview(panel, getToken) {
  const section = node('section');
  const message = node('p', '', { role: 'status' });
  const decisionMessage = node('p', '', { role: 'status' });
  const list = node('div');
  const winners = node('div');
  const filter = node('select', undefined, { ariaLabel: 'Stav komunitného príspevku' });
  for (const [value, label] of Object.entries(statusLabel)) {
    filter.append(node('option', value === 'draft' ? 'Moje rozpracované' : label, { value }));
  }
  filter.value = 'pending';
  let api, version = 0, offset = 0;
  const more = node('button', 'Ďalšie zážitky', { hidden: true, onclick: () => load(false) });
  const reload = node('button', 'Obnoviť zážitky', { onclick: () => load() });
  filter.onchange = () => load();
  const calendar = panel.querySelector('h2');
  section.append(node('h2', 'Turistické zážitky'), filter, reload, decisionMessage, message, list, more,
    node('h3', 'Fotografia týždňa'), winners);
  calendar.before(section);

  const intake = node('details');
  const intakeForm = document.getElementById('community-intake-template').content.cloneNode(true);
  intake.append(node('summary', 'Pridať doručené fotografie'), intakeForm);
  section.querySelector('h2').after(intake);
  const form = intake.querySelector('form');
  const intakeMessage = intake.querySelector('[role="status"]');
  let submitExperience = createSubmission();
  form.onsubmit = async event => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    const report = (text, values) => {
      intakeMessage.textContent = values ? text.replace(/\{(\w+)\}/g, (_, key) => values[key]) : text;
    };
    try {
      api ??= await connect(getToken);
      await submitExperience(api, form.elements, report);
      form.reset();
      report('Fotografie sú uložené a čakajú na schválenie.');
      filter.value = 'pending';
      await load();
    } catch (error) {
      report(error.message);
    } finally {
      button.disabled = false;
    }
  };


  async function loadResults() {
    winners.replaceChildren();
    const results = await api.rpc('results');
    for (const result of results) {
      const card = node('article');
      card.append(node('h4', result.place), node('p',
        [formatVotingWeek(result.week), result.author, result.votes + ' hlasov'].join(' · ')));
      const media = { bucket: 'community-photos', path: result.post_id + '/' + result.photo, photo: result.photo };
      card.append(await mediaFigure(api, media, result, true));
      if (result.confirmed_at) card.append(node('p', 'Víťaz potvrdený'));
      else card.append(node('button', 'Potvrdiť víťaza', { onclick: async event => {
        const button = event.currentTarget;
        button.disabled = true;
        try {
          await api.rpc('confirm', { result_week: result.week });
          await loadResults();
        } catch (error) {
          message.textContent = error.message;
          button.disabled = false;
        }
      }}));
      winners.append(card);
    }
    if (!results.length) winners.textContent = 'Zatiaľ bez výsledku.';
  }

  async function cardFor(post) {
    const card = node('article');
    card.append(node('h3', post.place),
      node('p', [post.country, post.author, statusLabel[post.status]].join(' · ')),
      node('p', 'Identifikátor účtu autora: ' + post.user_id),
      node('p', 'Vytvorený: ' + new Date(post.created_at).toLocaleString('sk-SK')),
      node('p', post.description, { className: 'review-description' }),
      node('p', 'Súhlas so zverejnením: ' + (post.publish_consent ? 'áno' : 'nie')),
      node('p', 'Súhlas s propagáciou na sociálnych sieťach: ' + (post.promotion_consent ? 'áno' : 'nie')));
    if (post.reason) card.append(node('p', post.reason, { className: 'review-description' }));
    card.append(...await Promise.all(slots(post).map(media => mediaFigure(api, media, post, true))));
    if (post.status === 'draft' && post.user_id === api.owner) {
      const feedback = node('p', '', { role: 'status' });
      card.append(node('button', 'Odoslať koncept na schválenie', { type: 'button', onclick: async event => {
        const button = event.currentTarget;
        const session = getToken();
        button.disabled = true;
        feedback.textContent = 'Overujem uložené súbory…';
        try {
          await api.submit(post.id);
          if (getToken() !== session || !card.isConnected) return;
          filter.value = 'pending';
          await load();
        } catch (error) {
          feedback.textContent = error.message;
        } finally {
          button.disabled = false;
        }
      }}), feedback);
    }
    if (post.status === 'approved') {
      const galleryLink = node('a', 'Otvoriť galériu', { href: '/komunita.html#galeria-sekcia' });
      const galleryAction = node('p');
      galleryAction.append(galleryLink);
      card.append(galleryAction);
    }
    if (post.status !== 'pending') return card;
    const reason = node('textarea', undefined, { maxLength: 2000, rows: 4 });
    const label = node('label', 'Dôvod zamietnutia alebo vrátenia');
    label.append(reason);
    card.append(label);
    for (const [decision, title, confirmation] of [
      ['approved', 'Schváliť a zverejniť', 'Príspevok „%s“ bol zverejnený v galérii.'],
      ['returned', 'Vrátiť na prepracovanie', 'Príspevok „%s“ bol vrátený na prepracovanie.'],
      ['rejected', 'Zamietnuť', 'Príspevok „%s“ bol zamietnutý.']
    ]) {
      card.append(node('button', title, { onclick: async () => {
        decisionMessage.textContent = '';
        if (decision !== 'approved' && !reason.value.trim()) {
          message.textContent = 'Uveď dôvod rozhodnutia.';
          reason.focus();
          return;
        }
        const buttons = [...card.querySelectorAll('button')];
        buttons.forEach(button => { button.disabled = true; });
        const session = getToken();
        try {
          await api.rpc('review', { post_id: post.id, decision, explanation: reason.value });
          if (getToken() !== session) return;
          decisionMessage.textContent = confirmation.replace('%s', () => post.place);
          await load();
        } catch (error) {
          if (getToken() !== session) return;
          message.textContent = error.message;
          buttons.forEach(button => { button.disabled = false; });
        }
      }}));
    }
    return card;
  }

  async function load(reset = true) {
    const current = ++version;
    if (reset) {
      offset = 0;
      list.replaceChildren();
    }
    more.disabled = true;
    message.textContent = 'Načítavam…';
    try {
      api ??= await connect(getToken);
      const ownDrafts = filter.value === 'draft' ? '&user_id=eq.' + encodeURIComponent(api.owner) : '';
      const query = '?status=eq.' + filter.value + ownDrafts + '&order=created_at.desc,id.desc&limit=20&offset=' + offset;
      const posts = await (await api.request(collection + query)).json();
      const cards = await Promise.all(posts.map(cardFor));
      if (current !== version || !getToken()) return;
      offset += posts.length;
      list.append(...cards);
      if (!offset) list.append(node('p', 'Žiadne zážitky v tomto stave.'));
      more.hidden = cards.length < 20;
      message.textContent = '';
      if (reset) await loadResults();
    } catch (error) {
      if (current === version && getToken()) message.textContent = error.message;
    } finally {
      if (current === version) more.disabled = false;
    }
  }

  return { load, clear() {
    version++;
    submitExperience = createSubmission();
    form.reset();
    intake.open = false;
    intakeMessage.textContent = '';
    list.replaceChildren();
    winners.replaceChildren();
    decisionMessage.textContent = '';
    message.textContent = '';
  }};
}
