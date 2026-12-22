const productionUrl = 'https://ijctkszgvhinoubtbyfb.supabase.co';
const testUrl = 'https://kybpriwidaepnhmpefsm.supabase.co';

module.exports = function communityConfig(env = process.env) {
  if (env.VERCEL_ENV === 'preview' && env.VERCEL_GIT_COMMIT_REF === 'test/turisticka-komunita') {
    return {
      url: testUrl,
      key: 'sb_publishable_yUhd9HXq7PFf_DNIy5H-Kw_z4IVgNcG',
      secret: env.KAMV_SUPABASE_SERVICE_ROLE_KEY
    };
  }

  const dedicated = {
    url: env.KAMV_SUPABASE_URL,
    key: env.KAMV_SUPABASE_PUBLISHABLE_KEY,
    secret: env.KAMV_SUPABASE_SERVICE_ROLE_KEY
  };
  if (env.VERCEL_ENV !== 'production') {
    if (env.VERCEL_ENV === 'preview' && dedicated.url?.replace(/\/+$/, '') === productionUrl) return {};
    return dedicated;
  }

  const hasDedicatedConfig = Object.values(dedicated).some(Boolean);
  const config = hasDedicatedConfig ? dedicated : {
    url: env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL,
    key: env.SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    secret: env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY
  };
  if (config.url?.replace(/\/+$/, '') !== productionUrl) return {};
  return { ...config, url: productionUrl };
};
