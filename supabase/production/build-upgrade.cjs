const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const migrations = join(__dirname, '../migrations');
function migrationBody(filename) {
  const script = readFileSync(join(migrations, filename), 'utf8').trim();
  const transaction = /^begin;\s*([\s\S]*?)\s*commit;$/i.exec(script);
  if (!transaction) throw Error('Expected a transaction in ' + filename);
  return transaction[1];
}

const archive = readFileSync(join(__dirname, 'prepare-legacy.sql'), 'utf8').trim();
const original = migrationBody('20261211194842_community.sql');
const bucketInsert = /insert into storage\.buckets\(id,name,public,file_size_limit,allowed_mime_types\) values\s+[^;]+;/;
if (!bucketInsert.test(original)) throw Error('The community bucket setup has changed.');
const install = original.replace(bucketInsert, statement => statement.slice(0, -1) + `
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;`);
const voteStatus = migrationBody('20261220194807_community_vote_status.sql');

process.stdout.write(['begin;', archive, install, voteStatus, 'commit;', ''].join('\n\n'));
