module.exports = function communityConfig(env = process.env) {
  if (env.VERCEL_ENV === 'preview' && env.VERCEL_GIT_COMMIT_REF === 'test/turisticka-komunita') {
    return {
      url: 'https://kybpriwidaepnhmpefsm.supabase.co',
      key: 'sb_publishable_yUhd9HXq7PFf_DNIy5H-Kw_z4IVgNcG'
    };
  }
  return {
    url: env.KAMV_SUPABASE_URL,
    key: env.KAMV_SUPABASE_PUBLISHABLE_KEY
  };
};
