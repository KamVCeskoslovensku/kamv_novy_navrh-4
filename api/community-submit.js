const communityConfig = require('../community-server-config.cjs');

const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const { mkdtemp, rm, writeFile } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const ffprobe = require('@derhuerst/ffprobe-static');

const probe = promisify(execFile);
const megabyte = 1_000_000;
const imageFormats = {
  'image/jpeg': 'jpeg_pipe', 'image/png': 'png_pipe', 'image/webp': 'webp_pipe'
};
const videoFormats = {
  'video/mp4': 'mov', 'video/quicktime': 'mov', 'video/webm': 'matroska'
};

async function verifyFile(response, path, video) {
  const limit = (video ? 50 : 10) * megabyte;
  const type = response.headers.get('content-type')?.split(';')[0];
  const format = (video ? videoFormats : imageFormats)[type];
  const length = response.headers.get('content-length');
  if (!response.ok || !response.body || !Object.hasOwn(video ? videoFormats : imageFormats, type) ||
      (length !== null && Number(length) > limit)) {
    await response.body?.cancel();
    throw Error('Súbor chýba, má nepodporovaný formát alebo prekračuje limit.');
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > limit) throw Error('Súbor prekračuje povolený limit.');
    chunks.push(chunk);
  }
  if (!size) throw Error('Súbor je prázdny.');
  await writeFile(path, Buffer.concat(chunks, size));
  let metadata;
  try {
    const { stdout } = await probe(ffprobe, [
      '-v', 'error', '-protocol_whitelist', 'file', '-f', format,
      '-show_format', '-show_streams', '-of', 'json', path
    ], { timeout: 8000, maxBuffer: 128 * 1024 });
    metadata = JSON.parse(stdout);
  } catch {
    throw Error('Súbor sa nedá načítať ako fotografia alebo video.');
  }
  if (!metadata.streams?.some(stream =>
    stream.codec_type === 'video' && stream.width > 0 && stream.height > 0 && !stream.disposition?.attached_pic
  )) throw Error('Súbor neobsahuje prehrateľný obraz.');
  if (video) {
    const duration = Number(metadata.format?.duration);
    if (!Number.isFinite(duration) || duration <= 0 ||
        Math.max(duration, ...metadata.streams.map(stream => Number(stream.duration) || 0)) > 60) {
      throw Error('Video musí mať overiteľnú dĺžku najviac 60 sekúnd.');
    }
  }
}

module.exports = async function submit(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  const { url, key } = communityConfig();
  const secret = process.env.KAMV_SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || !secret) return res.status(503).json({ message: 'Odosielanie zatiaľ nie je nastavené.' });
  const authorization = req.headers.authorization;
  const id = req.body?.id;
  if (!authorization?.startsWith('Bearer ')) return res.status(401).json({ message: 'Najprv sa prihlás.' });
  if (typeof id !== 'string' || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) {
    return res.status(400).json({ message: 'Neplatný príspevok.' });
  }
  const headers = { apikey: key, Authorization: authorization };
  const request = (path, options) => fetch(url + path, { signal: AbortSignal.timeout(12000), ...options });
  let directory;
  try {
    const identity = await request('/auth/v1/user', { headers });
    if (!identity.ok) return res.status(401).json({ message: 'Prihlásenie vypršalo.' });
    const user = await identity.json();
    if (user.is_anonymous) return res.status(403).json({ message: 'Prihlás sa cez e-mail.' });
    const rows = await request('/rest/v1/community_posts?select=photo_count,has_video,status&id=eq.' +
      id + '&user_id=eq.' + user.id, { headers });
    if (!rows.ok) throw Error('Príspevok sa nepodarilo načítať.');
    const [post] = await rows.json();
    if (!post) return res.status(404).json({ message: 'Príspevok sa nenašiel.' });
    if (post.status === 'pending') return res.status(204).end();
    if (post.status !== 'draft') return res.status(409).json({ message: 'Príspevok už bol spracovaný.' });
    directory = await mkdtemp(join(tmpdir(), 'kamv-'));
    const objects = Array.from({ length: post.photo_count }, (_, index) => ['community-photos', index + 1]);
    if (post.has_video) objects.push(['community-videos', 'video']);
    for (const [bucket, slot] of objects) {
      const file = await request('/storage/v1/object/authenticated/' + bucket + '/' + id + '/' + slot, { headers });
      await verifyFile(file, join(directory, String(slot)), slot === 'video');
    }
    const serviceHeaders = { apikey: secret, 'Content-Type': 'application/json' };
    if (!secret.startsWith('sb_secret_')) serviceHeaders.Authorization = 'Bearer ' + secret;
    const result = await request('/rest/v1/rpc/community_submit', {
      method: 'POST',
      headers: serviceHeaders,
      body: JSON.stringify({ post_id: id, submitter: user.id })
    });
    if (!result.ok) throw Error('Príspevok sa nepodarilo odoslať na schválenie.');
    return res.status(204).end();
  } catch (error) {
    if (error.code || error.name !== 'Error') {
      return res.status(503).json({ message: 'Overenie súborov zlyhalo. Skús to znova.' });
    }
    return res.status(422).json({ message: error.message });
  } finally {
    if (directory) await rm(directory, { recursive: true, force: true });
  }
};

module.exports.verifyFile = verifyFile;
