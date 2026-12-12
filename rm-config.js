/* ROADMAP backend settings.
   url and anonKey come from the Supabase project for this site. The publishable
   key is public by design: every table behind it is protected by row-level
   security, so a visitor can only ever read and write their own progress and
   certificates, and the verification function returns nothing but what is
   printed on the certificate. */
window.RM_CONFIG = {
  url: 'https://embacqcpyvieeudzpmbe.supabase.co',
  anonKey: 'sb_publishable_-WNr3Sjhib4GQfLsyLtqIg_9Z3_ccGU',
  site: 'https://roadmaps-bpc-core.vercel.app'
};
