// Who is on the phone. Bulbul v4 Flash has more than 200 voices, so a quilt does not sound like a manager.
// Every name here is checked against Sarvam's API spec in test/sarvam.test.mjs.
export const VOICES = {
  'hi-IN': {
    cold: 'simran_hi_latenight',
    sankranti: 'vaibhav_hi_social',
    latework: 'ritu_hi_conversation',
    wedding: 'rehan_hi_social',
    yearend: 'ratan_hi_latenight',
    holi: 'vaibhav_hi_social',
    cricket: 'ratan_hi_sports',
    heat: 'ashok_hi_character',
    trip: 'roopa_hi_companion',
    rain: 'sanchita_hi_romantic',
    fever: 'ratan_hi_latenight_warm',
    festive: 'roopa_hi_companion',
    diwali: 'mukul_hi_suspense',
    wedding2: 'rehan_hi_social',
    parties: 'vaibhav_hi_social',
    tomorrow: 'shubh_hi_stories_mixed',
    crowd: 'simran_hi_social_excited',
  },
  'en-IN': {
    cold: 'neha_en_latenight',
    sankranti: 'ojas_en_social',
    latework: 'simran_en_conversation',
    wedding: 'sunny_en_social',
    yearend: 'varun_en_suspense',
    holi: 'ojas_en_social',
    cricket: 'ashwin_en_sports_energetic',
    heat: 'rustom_en_suspense',
    trip: 'roopa_en_conversational',
    rain: 'ritu_en_latenight',
    fever: 'shubh_en_narration_gentle',
    festive: 'roopa_en_conversational',
    diwali: 'varun_en_suspense',
    wedding2: 'sunny_en_social',
    parties: 'ojas_en_social',
    tomorrow: 'dev_en_conversational',
    crowd: 'ashwin_en_sports_energetic',
  },
};
// The other nine languages have fewer voices, so there each voice plays a part instead of one single day.
const PARTS = {
  'bn-IN': {
    she: 'roopa_bn_conversational',
    he: 'arnab_bn_conversation',
    thing: 'roopa_bn_conversational',
    tomorrow: 'bimal_bn_suspense',
  },
  'ta-IN': {
    she: 'thenmozhi_ta_customer',
    he: 'arun_ta_customer',
    elder: 'meenakshi_ta_narration',
    thing: 'aravind_ta_suspense',
    tomorrow: 'gokul_ta_narration',
  },
  'te-IN': {
    she: 'pooja_te_conversation',
    he: 'srinath_te_customer',
    elder: 'kavitha_te_conversation',
    thing: 'harika_te_stories_dramatic',
    tomorrow: 'chiranjeevi_te_stories',
  },
  'mr-IN': {
    she: 'ishita_mr_conversational',
    he: 'nilesh_mr_conversation',
    elder: 'ritu_mr_narration',
    thing: 'rupali_mr_stories',
    tomorrow: 'mukul_mr_stories',
  },
  'gu-IN': {
    she: 'pooja_gu_conversational',
    he: 'bhavik_gu_conversation',
    thing: 'pooja_gu_customer',
    tomorrow: 'bhavik_gu_conversation',
  },
  'kn-IN': {
    she: 'chaitra_kn_conversation',
    he: 'chetan_kn_conversation',
    elder: 'sahana_kn_customer',
    thing: 'hamsa_kn_narration',
    tomorrow: 'prajwal_kn_narration',
  },
  'ml-IN': {
    she: 'anagha_ml_companion',
    he: 'sreejith_ml_customer',
    thing: 'nimisha_ml_companion',
    tomorrow: 'midhun_ml_companion',
  },
  'pa-IN': {
    she: 'harpreet_pa_narration',
    he: 'anand_pa_conversation',
    thing: 'harpreet_pa_narration',
    tomorrow: 'jaspal_pa_banking',
  },
  'od-IN': {
    she: 'rashmita_or_companion',
    he: 'niranjan_or_companion',
    elder: 'ipsita_or_customer',
    thing: 'barsha_or_stories',
    tomorrow: 'soumya_or_stories',
  },
  'hi-IN': { she: 'suhani_hi_social', he: 'rehan_hi_social' },
  'en-IN': { she: 'ishita_en_social', he: 'sunny_en_social' },
};
// Who plays each day when nobody was named.
const ROLES = {
  sankranti: 'he',
  latework: 'she',
  wedding: 'he',
  holi: 'he',
  trip: 'elder',
  festive: 'elder',
  wedding2: 'he',
  parties: 'he',
  tomorrow: 'tomorrow',
};
export const LANGS = Object.keys(PARTS);

/** The voice for a call: a person's own gender first, then the day's own voice, then the part it plays. */
export const voiceFor = (lang, day, gender) => {
  const parts = PARTS[lang] || PARTS['en-IN'];
  if (gender === 'female') return parts.she;
  if (gender === 'male') return parts.he;
  return VOICES[lang]?.[day] || parts[ROLES[day] || 'thing'] || VOICES[lang]?.cold || parts.she;
};
