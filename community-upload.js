import { collection, photoTypes, slots, videoTypes } from './community-api.js';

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

export function createSubmission() {
  let draft;
  return async (api, fields, report, revises) => {
    const photos = [...fields.photos.files];
    const video = fields.video?.files[0];
    const files = [...photos, ...(video ? [video] : [])];
    const data = Object.fromEntries(['place', 'country', 'author', 'description'].map(name => [name, fields[name].value.trim()]));
    Object.assign(data, { photo_count: photos.length, has_video: Boolean(video),
      publish_consent: fields.publish_consent.checked, promotion_consent: fields.promotion_consent.checked, revises });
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
      report('Nahrávam súbor {current} z {total}…', { current: index + 1, total: files.length });
      try {
        await api.upload(media, files[index]);
      } catch (error) {
        if (error.status !== 409 && !/already exists|duplicate/i.test(error.message)) throw error;
      }
      draft.uploaded.add(index);
    }
    report('Overujem súbory a odosielam príspevok…');
    await api.submit(draft.post.id);
    draft = undefined;
  };
}
