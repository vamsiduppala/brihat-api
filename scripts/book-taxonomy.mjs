/**
 * Additive subject routes for the complete, unedited Brihat source.
 * These rules create finding aids, never rewrite a passage or derive a new
 * astrological rule. Canonical chapter/entry routes remain the completeness
 * authority. One passage can belong to every applicable subject route.
 */

export const aliases = {
  'children': ['children', 'child', 'progeny', 'offspring', 'sons', 'daughters', 'putra', 'suta', 'santana', 'fertility', 'childlessness'],
  'children/fertility_and_conception': ['fertility', 'conceive', 'conception', 'pregnancy', 'pregnant', 'barren', 'sterility', 'childlessness', 'infertility', 'no children'],
  'children/fertility_and_conception/delay_and_difficulty': ['delayed children', 'difficulty having children', 'late childbirth', 'obtainment of progeny', 'delay'],
  'children/adoption_and_upbringing': ['adoption', 'adopted', 'foster', 'upbringing', 'nurtured', 'three mothers', '3 mothers', 'two fathers'],
  'children/number_and_multiple_births': ['number of children', 'how many children', 'many sons', 'single issue', 'only child', 'twins', 'multiple births'],
  'children/sons_and_daughters': ['son', 'daughter', 'male issue', 'female issue', 'gender', 'sex of children'],
  'children/timing/age_of_parent': ['age at childbirth', 'when will I have children', 'year of childbirth', 'age of parent'],
  'children/timing/dasha_and_subperiods': ['dasha childbirth', 'dasa children', 'antardasa children', 'periods of childbirth'],
  'children/timing/transits': ['transit children', 'Saturn transit progeny'],
  'children/health_loss_and_longevity': ['loss of children', 'child death', 'miscarriage', 'abortion', 'children health', 'child longevity'],
  'children/relationship_character_and_happiness': ['happiness from children', 'inimical sons', 'child character', 'children relationship'],
  'children/indicators/fifth_house_and_lord': ['fifth house', '5th house', 'fifth lord', '5th lord', 'putra bhava'],
  'children/indicators/jupiter_and_putrakaraka': ['Jupiter progeny', 'putrakaraka', 'putra karaka', 'santana karaka'],
  'children/indicators/sapthamsa': ['sapthamsa', 'saptamsa', 'saptamsha', 'sapthamamsa', 'saptamamsa', 'sapthamamsha', 'D7', 'D-7'],
  'children/indicators/upapada': ['upapada children', 'upa pada sons'],
  'children/indicators/ashtakavarga': ['ashtakavarga children', 'ashtaka varga progeny', 'Jupiter rekhas'],
  'children/remedies_and_curses': ['childlessness remedies', 'progeny curse', 'previous birth curse', 'lack of male issue'],
  'children/birth_conditions': ['childbirth', 'child birth', 'delivery', 'birth circumstances', 'birth defects'],
  'marriage_and_relationships': ['marriage', 'married life', 'husband', 'wife', 'spouse', 'partner', 'wedding', 'seventh house', '7th house'],
  'family/mother': ['mother', 'maternal', 'matru', 'matri'],
  'family/father': ['father', 'paternal', 'pitru', 'pitri'],
  'family/siblings': ['sibling', 'brother', 'sister', 'co-born', 'coborn', 'preborn', 'after-born'],
  'wealth_and_finances': ['wealth', 'money', 'finance', 'income', 'rich', 'poverty', 'penury', 'debt', 'earnings'],
  'career_and_status': ['career', 'profession', 'work', 'job', 'occupation', 'livelihood', 'authority', 'promotion', 'reputation'],
  'education_and_knowledge': ['education', 'study', 'learning', 'knowledge', 'intelligence', 'scholar', 'school', 'college'],
  'health_and_body': ['health', 'disease', 'illness', 'body', 'injury', 'sickness', 'medical'],
  'longevity_and_death': ['longevity', 'lifespan', 'life span', 'death', 'maraka', 'ayurdaya'],
  'property_home_and_vehicles': ['property', 'home', 'house', 'land', 'vehicle', 'conveyance', 'real estate'],
  'travel_and_residence': ['travel', 'journey', 'foreign', 'abroad', 'relocation', 'residence'],
  'spirituality_and_religion': ['religion', 'spiritual', 'dharma', 'moksha', 'ascetic', 'worship', 'ritual'],
  'remedies': ['remedy', 'remedies', 'remedial', 'shanti', 'charity', 'mantra', 'worship'],
  'techniques/periods': ['dasha', 'dasa', 'period', 'antardasa', 'antardasha', 'pratyantar', 'sookshma', 'prana'],
  'techniques/divisions': ['varga', 'divisional', 'navamsa', 'navamsha', 'hora', 'decanate', 'drekkana'],
  'techniques/strengths': ['bala', 'strength', 'shadbala', 'vimsopaka', 'ishta', 'kashta'],
  'techniques/ashtakavarga': ['ashtakavarga', 'ashtaka varga', 'rekha', 'bindu', 'pinda', 'shodhana'],
  'techniques/karakas': ['karaka', 'karakatwa', 'significator', 'atmakaraka', 'putrakaraka'],
  'techniques/arudha_and_padas': ['arudha', 'pada', 'upapada', 'upa pada', 'bhava pada'],
  'techniques/yogas': ['yoga', 'combination', 'raja yoga', 'nabhasa', 'panchamahapurusha'],
  'techniques/aspects': ['aspect', 'drishti', 'drig', 'graha drishti', 'rashi drishti'],
};

const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/<[^>]*>/g, ' ').replace(/&(?:amp|nbsp|lt|gt);/g, ' ').replace(/[’‘]/g, "'").replace(/\s+/g, ' ');
const has = (text, pattern) => pattern.test(text);

const subjectRules = [
  ['family/mother', /\b(mother|mothers|maternal|matru|matri|matruka)\b/],
  ['family/father', /\b(father|fathers|paternal|pitru|pitri|pitruka)\b/],
  ['family/parents', /\bparents?|parentage\b/],
  ['family/siblings', /\b(brothers?|sisters?|siblings?|co[- ]?born|preborn|after[- ]born|bhratru|bhratri|dhratru)\b/],
  ['family/siblings/elder', /\b(elder|older|preborn|pre[- ]born)\b/],
  ['family/siblings/younger', /\b(younger|after[- ]born|later[- ]born)\b/],
  ['family/maternal_uncle', /\bmaternal uncle\b/],
  ['family/in_laws', /\b(?:father|mother|brother|sister|son|daughter)[- ]in[- ]law\b|\b(?:wife's brother|brother's wife|son's wife)\b/],
  ['family/relatives_and_lineage', /\b(family|families|relatives?|kinsm[ae]n|kinship|lineage|dynasty|ancestors?|grandsons?|granddaughters?|grandparents?)\b/],
  ['marriage_and_relationships', /\b(marriage|marry|married|marital|wife|wives|husband|spouse|consort|wedlock|wedding|conjugal|dara ?karaka|streekaraka|kalatra)\b/],
  ['marriage_and_relationships/timing', /\b(?:time|age|year|delay|early|late)\b.{0,75}\b(marriage|marry|married)\b|\b(marriage|marry|married)\b.{0,75}\b(?:age|year|delay)\b/],
  ['marriage_and_relationships/multiple_marriages', /\b(?:many|two|three|2|3|plurality of|number of|second|third|2nd|3rd)\b.{0,30}\b(?:wives|wife|marriages?|spouse)\b/],
  ['marriage_and_relationships/loss_separation_and_widowhood', /\bwidow(?:hood|er)?\b|\b(loss|death|separation|deprival)\b.{0,50}\b(wife|wives|husband|spouse|marriage)\b/],
  ['marriage_and_relationships/sexuality_and_intimacy', /\b(sexual|sex|libidinous|lust|lustful|sensuous|unchaste|chastity|unchastity|adultery|cohabit|intercourse|bed pleasures|others' wives)\b/],
  ['wealth_and_finances', /\b(wealth|wealthy|rich|riches|money|finance|financial|income|earnings|gains|prosperity|affluen\w*|poverty|penury|poor|indigent|debt|debts|treasure|gold|jewels?|gems?|precious stones)\b/],
  ['wealth_and_finances/poverty_and_loss', /\b(poverty|penury|poor|indigent|begging|beggar|impoverished)\b|\bloss of wealth\b/],
  ['wealth_and_finances/income_and_gains', /\b(income|earnings|gains|acquisition|profit|profits)\b/],
  ['wealth_and_finances/expenses_and_charity', /\b(expenses?|expenditure|spendthrift|spending|charity|charitable|donations?)\b/],
  ['wealth_and_finances/debts', /\bdebts?\b/],
  ['wealth_and_finances/inheritance', /\b(inherit\w*|wealth of the dead|ancestral wealth)\b/],
  ['career_and_status', /\b(profession|occupation|career|livelihood|employment|jobs?|service|king|kings|royal|royalty|minister|ministers|authority|rank|honour|honor|fame|reputation|famous|status)\b/],
  ['career_and_status/profession_and_livelihood', /\b(profession|occupation|career|livelihood|employment|jobs?|trader|trading|trade|merchant|business|arts|crafts|craftsman)\b/],
  ['career_and_status/authority_and_royal_association', /\b(king|kings|royal|royalty|minister|ministers|authority|ruler|rulers|kingdom|commander|army)\b/],
  ['career_and_status/fame_honour_and_reputation', /\b(fame|honour|honor|famous|reputation|defame|disgrace|humiliation|respect|renown)\b/],
  ['education_and_knowledge', /\b(education|educated|learning|learned|knowledge|intellect|intelligence|intelligent|scholar|scholarship|grammar|mathematics|shastra|shasta|veda|vedic|scriptures?|literature|poet|poetry|eloquen\w*)\b/],
  ['education_and_knowledge/arts_and_speech', /\b(arts?|music|musical|poet|poetry|eloquen\w*|speech|orator|speaker|singing|dancing|crafts?|painting)\b/],
  ['health_and_body', /\b(health|healthy|disease|diseases|sickness|sickly|sick|illness|ailment|disorder|disorders|ulcer|ulcers|wounds?|injur\w*|physique|limbs?|bodily|body|deform\w*|defective|blind|blindness|deaf|dumb|leprosy|leucoderma|fever|insan\w*|lunatic|epilep\w*)\b/],
  ['health_and_body/appearance_and_physique', /\b(appearance|physique|complexion|beauty|beautiful|ugly|bodily|stout|corpulen\w*|emaciat\w*|features|moles?|marks|scars|limbs?)\b/],
  ['health_and_body/injury_and_accidents', /\b(injur\w*|wounds?|ulcers?|bruises?|accident|falls?|drown\w*|burn\w*|poison\w*|snake[- ]?bite|weapons?)\b/],
  ['health_and_body/mental_conditions', /\b(lunatic|lunacy|insan\w*|madness|epilep\w*|mental|mind|anxiety|distress|sorrow|grief)\b/],
  ['health_and_body/eyes_and_vision', /\b(eyes?|blind|blindness|vision|sight)\b/],
  ['health_and_body/ears_and_hearing', /\b(ears?|deaf|deafness|hearing)\b/],
  ['health_and_body/speech_and_mouth', /\b(speech|dumb|dumbness|stammer\w*|teeth|dental|mouth|tongue|lips?)\b/],
  ['health_and_body/tissues_and_humours', /\b(dhatu|humours?|humors?|phlegm\w*|bilious|bile|windy|blood|bones?|marrow|semen|muscles?|skin)\b/],
  ['longevity_and_death', /\b(longevity|life[- ]span|span of life|long[- ]lived|short[- ]lived|long life|short life|death|dead|dying|die|dies|maraka|killer|ayurdaya|ayu)\b/],
  ['longevity_and_death/maraka_and_fatal_periods', /\b(maraka|killer|death[- ]inflicting|death[- ]dealing|fatal)\b/],
  ['longevity_and_death/afterlife_and_rebirth', /\b(afterlife|rebirth|previous birth|past birth|future birth|heaven|hell|emancipation|departed souls?)\b/],
  ['property_home_and_vehicles', /\b(lands?|houses?|home|homes|property|properties|mansions?|buildings?|residential|conveyances?|vehicles?|chariots?|palaces?)\b/],
  ['property_home_and_vehicles/land_and_buildings', /\b(lands?|property|properties|mansions?|buildings?|residential|palaces?|household)\b/],
  ['property_home_and_vehicles/conveyances', /\b(conveyances?|vehicles?|chariots?|carriages?)\b/],
  ['animals_and_livestock', /\b(quadrupeds?|animals?|livestock|cows?|buffaloes?|elephants?|horses?|cattle|dogs?|cats?|tigers?|serpents?|snakes?|birds?)\b/],
  ['travel_and_residence', /\b(travel|travels|journey|journeys|foreign|abroad|residen\w*|pilgrimage|wandering|exile|native place|distant land)\b/],
  ['travel_and_residence/foreign_lands', /\b(foreign|abroad|distant land|exile)\b/],
  ['conflict_enemies_and_confinement', /\b(enem\w*|enmity|battle|war|warfare|fight\w*|quarrel\w*|theft|thief|thieves|robber\w*|prison|imprison\w*|confinement|punishment|litigation|defeat|victory)\b/],
  ['spirituality_and_religion', /\b(religio\w*|spiritual\w*|dharma|moksha|emancipation|asceti\w*|worship\w*|rituals?|rites?|sacred|holy|shrine|pilgrimage|mantra|charity|pious|piety|deities|deity|god|gods)\b/],
  ['spirituality_and_religion/asceticism', /\b(asceti\w*|holy orders|renunciation|pravraj\w*|sanyas\w*|sannyas\w*|relinquishing)\b/],
  ['spirituality_and_religion/liberation_and_afterlife', /\b(moksha|emancipation|liberation|heavens?|hell|kaivalya)\b/],
  ['character_and_temperament', /\b(character|temperament|nature|disposition|virtu\w*|wicked|cruel|truthful|untruthful|honest|dishonest|courage|valour|valorous|anger|angry|fickle|greedy|miser|liberal|generous|gun[ae])\b/],
  ['remedies', /\b(remedies|remedy|remedial|antidotes?|relief|ward off|shanti|shanthi|propitiat\w*)\b/],
  ['remedies/worship_mantras_and_rituals', /\b(worship\w*|mantras?|japa|homa|havan|sacrifice|oblations?|religious rites|shraddha|rudra|mrityunjaya)\b/],
  ['remedies/charity_and_donations', /\b(charity|charitable|donations?|giving a cow|feed\w* brahmins|kanyadana|gifts?)\b/],
];

const planets = {
  sun: /\b(sun|surya|ravi|aditya|arka)\b/, moon: /\b(moon|chandra|chand[a-z]*|soma)\b/,
  mars: /\b(mars|kuja|mangala|mangal|bhauma|bhouma)\b/, mercury: /\b(mercury|budha)\b/,
  jupiter: /\b(jupiter|guru|brihaspati|brihaspathi|jiva|jeeva)\b/, venus: /\b(venus|shukra|sukra|bhargava)\b/,
  saturn: /\b(saturn|sani|shani|sauri)\b/, rahu: /\b(rahu|ascending node)\b/, ketu: /\b(ketu|descending node)\b/,
};
const signs = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
const divisions = {
  rashi: /\b(ra[sz]hi|rasi|d[- ]?1)\b/, hora: /\bhora\b/, decanate: /\b(decanate|decanato|decanates|drekkana|dreshkana|drekk[a-z]*)\b/,
  chaturthamsa: /\b(cha?th?urthamsa|chaturthamsa|chathurthamsa|d[- ]?4)\b/, sapthamsa: /\b(sapth?am[sa]h?a|sapthamsa|saptamsa|saptamsha|sapthamamsa|saptamamsa|sapthamamsha|saptamamsha|d[- ]?7)s?\b/,
  navamsha: /\b(navamsha|navamsa|d[- ]?9)\b/, dashamsa: /\b(dashamsa|dasamsa|dasamsha|dashamamsa|dasamamsa|d[- ]?10)\b/,
  dvadashamsa: /\b(dvadashamsa|dvadasamsa|dwadashamsa|dwadasamsa|d[- ]?12)\b/,
  shodashamsa: /\b(shodashamsa|shodasamsa|kalamsa|d[- ]?16)\b/, vimsamsa: /\b(vimsamsa|vimshamsa|d[- ]?20)\b/,
  siddhamsa: /\b(siddhamsa|siddhamsha|chaturvimshamsa|chaturvimsamsa|chathurvimsamsa|d[- ]?24)\b/,
  bhamsa: /\b(bhamsa|nakshatramsa|saptavimsamsa|sapthavimsamsa|d[- ]?27)s?\b/, trimsamsa: /\b(trimsamsa|trimshamsa|trimsamsha|d[- ]?30)\b/,
  chatvarimsamsa: /\b(chatvarimsamsa|chatvarimshamsa|khavedamsa|d[- ]?40)\b/,
  akshavedamsa: /\b(akshavedamsa|akshavedamsha|d[- ]?45)\b/, shashtiamsa: /\b(shashtiamsa|shastiamsa|shashtyamsa|d[- ]?60)\b/,
};
const periodSystems = {
  vimshottari: /\b(vimshottari|vimsottari|vimshottary)\b/, astottari: /\b(ashtottari|astottari)\b/,
  shodasottari: /\b(shodasottari|shodashottari)\b/, dwadashottari: /\b(dwadashottari|dwadashottari|dvadashottari)\b/,
  panchottari: /\bpanchottari\b/, shatabdika: /\b(shatabdika|satabdika|sutabdika)\b/,
  chaturashiti_sama: /\b(chaturashiti|chaturshiti|chaturasiti|chaturshitisama)\b/,
  dwisaptati_sama: /\b(dwisaptati|dvisaptati|dwisaptatisama)\b/, shastihayani: /\b(shastihayani|shashtihayani)\b/,
  shat_trimsat_sama: /\b(shat[- ]?trimsat|shatvim[a-z]*|shat[- ]?trimshat)\b/,
  kala: /\bkala dasha\b/, chakra: /\bchakra dasha\b/, kalachakra: /\bkala ?chakra\b/,
  chara: /\bchara dasha\b/, sthira: /\bsthira dasha\b/, kendra: /\bkendra dasha\b/,
  mandooka: /\b(mandooka|manduka)\b/, yogardha: /\byogardha\b/, shoola: /\b(shoola|shula) dasha\b/,
  trikona: /\btrikona dasha\b/, drig: /\b(drig|dirga) dasha\b/, lagnadi_rashi: /\blagnadi r[a-z]+ dasha\b/,
  panchswara: /\b(panchswara|panchaswara)\b/, yogini: /\byogini\b/, naisargika: /\bnaisargik[a]? dasha\b/,
  pinda: /\bpinda dasha\b/, sandhya: /\b(sandhya|sindhya) dasha\b/, pachaka: /\bpachaka\b/,
  tara: /\btara dasha\b/, ashtakavarga: /\bashta ?varga dasha\b/,
};

/** @returns {string[]} Subject paths; no ranking cap or maximum topics. */
export function classify(text, chapter, title = '') {
  const t = normalize(`${title}\n${text}`);
  const c = Number(chapter);
  const result = new Set();
  const add = path => result.add(path);
  const test = regex => has(t, regex);

  for (const [path, regex] of subjectRules) if (test(regex)) add(path);
  // "Elder" by itself can describe a teacher, and "house" usually means bhava.
  if (!result.has('family/siblings')) { result.delete('family/siblings/elder'); result.delete('family/siblings/younger'); }
  if (!test(/\b(land|lands|home|homes|property|properties|mansions?|buildings?|residential|conveyances?|vehicles?|chariots?|palaces?|housing|dwelling)\b/)) result.delete('property_home_and_vehicles');

  const child = c === 16 || c === 83 || c === 95 || c === 96 || test(divisions.sapthamsa) ||
    test(/\b(child(?:ren|less(?:ness)?|birth)?|progen(?:y|ic)|offspring|sons?|daughters?|grandsons?|granddaughters?|putra\w*|suta|santana|aputra\w*|kakavandhya|kakavandhya|barren(?:ness)?|infertil\w*|steril\w*|conceiv\w*|conception|pregnan\w*|adopt\w*|miscarriage|abortion|foetus|fetus|womb|uterus)\b|\b(?:male|female|adopted|single|no|without|devoid of|want of|lack of) issue\b|पुत्र|अपत्य|सन्तान|संतान|गर्भ/);
  if (child) {
    add('children');
    if (c === 16 || test(/\b(5th|fifth|putra|suta)\b.{0,20}\b(house|lord|bhava)|\bhouse of (?:children|progeny)\b/)) add('children/indicators/fifth_house_and_lord');
    if (test(/\bjupiter\b|\bputra ?karaka\b|\bsantana karaka\b/)) add('children/indicators/jupiter_and_putrakaraka');
    if (test(divisions.sapthamsa)) add('children/indicators/sapthamsa');
    if (c === 30 || test(/\bupa ?pada\b/)) add('children/indicators/upapada');
    if (c >= 66 && c <= 72 || test(/\bashta ?ka ?varga\b/)) add('children/indicators/ashtakavarga');
    if (test(/\b(conceiv\w*|conception|pregnan\w*|fertil\w*|infertil\w*|steril\w*|barren\w*|childless\w*|issue[- ]?less\w*|kakavandhya|womb|uterus)\b|\b(no|without|devoid of|depriv\w*|lack of|want of|obtain\w*|beget|birth of)\b.{0,35}\b(children|offspring|progeny|son|sons|issue)\b/)) add('children/fertility_and_conception');
    if (test(/\b(no children|no offspring|no son|no sons|childless\w*|issue[- ]?less\w*|barren\w*|infertil\w*|steril\w*|lack of male issue|want of male issue)\b/)) add('children/fertility_and_conception/absence_of_children');
    if (test(/\b(delay\w*|difficult\w*|ordalium|late|obstruction)\b/)) add('children/fertility_and_conception/delay_and_difficulty');
    if (test(/\b(adopt\w*|foster\w*|upbringing|brought up|nurtur\w*|purchase of a child|purchased child)\b|\b(?:three|3) mothers\b|\b(?:two|2) fathers\b/)) add('children/adoption_and_upbringing');
    if (test(/\b(twins?|multiple births?|number of children|number of sons|many children|many sons|many daughters|single issue|one child only|few children|limited number)\b|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|[1-9]|10)\s+(?:sons?|daughters?|children)\b/)) add('children/number_and_multiple_births');
    if (test(/\btwins?|multiple births?\b/)) add('children/number_and_multiple_births/twins');
    if (test(/\b(sons?|daughters?|male issue|female issue)\b/)) add('children/sons_and_daughters');
    if (test(/\b(daughters?|female issue)\b/)) add('children/sons_and_daughters/daughters');
    if (test(/\b(sons?|male issue)\b/)) add('children/sons_and_daughters/sons');
    if (test(/\b(questionable birth|illegal birth|illegal product|others?['’]?s? loins|parentage)\b/)) add('children/parentage');
    if (test(/\b(happiness|happy|joy|affection|inimical|enemies|character|deeds|valorous|successful|strong|grief|sorrow|distress)\b/)) add('children/relationship_character_and_happiness');
    if (test(/\b(age|years?|months?|delay\w*|early|late)\b/)) add('children/timing/age_of_parent');
    if (c >= 46 && c <= 65 || test(/\b(dasha|dasa|antardasa|antardasha|pratyantar|sookshma|periods?)\b/)) add('children/timing/dasha_and_subperiods');
    if (test(/\btransits?\b/)) add('children/timing/transits');
    if (test(/\b(health|disease|disorder|sick\w*|distress|death|die|dies|dead|loss|lose|lost|depriv\w*|destroy\w*|longevity|miscarriage|abortion|quit the world|pass away|passed away)\b/)) add('children/health_loss_and_longevity');
    if (test(/\b(miscarriage|abortion|foetus|fetus|stillborn|stillbirth)\b/)) add('children/health_loss_and_longevity/pregnancy_loss');
    if (c === 83 || test(/\b(curse\w*|remed\w*|shanti|propitiat\w*)\b/)) add('children/remedies_and_curses');
    if (c === 83 || test(/\bcurse\w*\b/)) {
      add('children/remedies_and_curses/previous_birth');
      for (const relation of ['serpent', 'father', 'mother', 'brother', 'maternal uncle', 'wife', 'departed souls']) {
        if (t.includes(relation === 'departed souls' ? 'departed soul' : relation)) add(`children/remedies_and_curses/${relation.replaceAll(' ', '_')}`);
      }
    }
    if ([9, 10, 12, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96].includes(c) || test(/\b(child ?birth|delivery|born as one of the twins|coil around|birth of a child|at birth)\b/)) add('children/birth_conditions');
    if (test(/\bsuta\b|\b(?:male|female) issue\b|\binterpret\w*\b/)) add('children/definitions_and_interpretation');
  }

  for (const [name, regex] of Object.entries(planets)) if (test(regex)) add(`planets/${name}`);
  for (const sign of signs) if (test(new RegExp(`\\b${sign}\\b`))) add(`zodiac/signs/${sign}`);
  for (const [name, regex] of Object.entries(divisions)) if (test(regex)) add(`techniques/divisions/${name}`);
  for (const [name, regex] of Object.entries(periodSystems)) if (test(regex)) add(`techniques/periods/systems/${name}`);
  if (test(/\b(nakshatra|asterism|lunar mansion|constellations?)\b/)) add('zodiac/nakshatras');
  if (test(/\b(movable|fixed|dual|quadruped|biped|watery|head rising|hind rising)\b/)) add('zodiac/sign_classifications');
  if (test(/\b(exalt\w*|debilitat\w*|dignit\w*|own signs?|own house|fall|moola[- ]?trikona|mulatrikona)\b/)) add('planets/dignities');
  if (test(/\b(friend|friends|friendly|enemy|enemies|inimical|neutral|temporary relationship|natural relationship)\b/)) add('planets/relationships');
  if (test(/\b(benefic\w*|malefic\w*|auspicious|inauspicious)\b/)) add('planets/benefic_and_malefic_nature');
  if (test(/\b(combust\w*|retrograd\w*|planetary war|eclipse\w*)\b/)) add('planets/astronomical_conditions');
  if (c === 25 || test(/\b(upagraha|sub[- ]planets?|non[- ]luminous|gulika|mandi|dhuma|vyatipata|paridhi|parivesha|chapa|dhwaja|sikhi|upaketu|prana[- ]pada)\b/)) add('techniques/subplanets_and_pranapada');
  if (test(/\b(gulika|mandi)\b/)) add('techniques/subplanets_and_pranapada/gulika_mandi');
  if (test(/\bprana[- ]pada\b/)) add('techniques/subplanets_and_pranapada/pranapada');
  if (c === 5 || test(/\b(bhava lagna|ghatika lagna|hora lagna|varnada|special ascendants?)\b/)) add('techniques/special_ascendants');
  if (c === 6 || c === 7 || test(/\b(vargas?|divisions|divisional)\b/)) add('techniques/divisions');
  if (c === 8 || c === 26 || test(/\b(aspects?|aspectual|drishti|drig)\b/)) add('techniques/aspects');
  if ([27, 28, 73].includes(c) || test(/\b(strength|bala|vimsopaka|shadbala|shad[- ]bala|ishta|kashta|rays|rasmi)\b/)) add('techniques/strengths');
  if (c === 28 || test(/\b(ishta|kashta)\b/)) add('techniques/strengths/ishta_and_kashta');
  if (c === 73 || test(/\b(rays|rasmi)\b/)) add('techniques/strengths/rays');
  for (const bala of ['sthana', 'dig', 'kala', 'cheshta', 'naisargika', 'drig', 'paksha', 'ayana', 'kendra', 'tribhaga', 'saptavargaja', 'ojhayugma', 'uccha']) {
    if (test(new RegExp(`\\b${bala}[a-z]* bala\\b`))) add(`techniques/strengths/${bala}_bala`);
  }
  if (c === 29 || c === 30 || test(/\b(arudha|upa ?pada|lagna pada|bhava padas?)\b/)) add('techniques/arudha_and_padas');
  if (c === 30 || test(/\bupa ?pada\b/)) add('techniques/arudha_and_padas/upapada');
  if (c === 31 || test(/\b(argala|intervention)\b/)) add('techniques/argala');
  if (c === 32 || test(/\b(karaka|karakas|karakatwa|significators?|atmakaraka|putrakaraka)\b/)) add('techniques/karakas');
  if (c === 33 || test(/\b(karakamsa|swamsa)\b/)) add('techniques/karakamsa');
  if (c === 34 || test(/\byoga karaka\b/)) add('techniques/yogas/yoga_karakas');
  if ([35, 36, 37, 38, 39, 40, 41, 42, 75, 79].includes(c) || test(/\byogas?\b/)) add('techniques/yogas');
  const yogaChapters = { 35: 'nabhasa', 36: 'other_named_yogas', 37: 'lunar', 38: 'solar', 39: 'raja', 40: 'royal_association', 41: 'wealth', 42: 'poverty', 75: 'panchamahapurusha', 79: 'asceticism' };
  if (yogaChapters[c]) add(`techniques/yogas/${yogaChapters[c]}`);
  if (c === 45 || test(/\b(avastha|avasthas|sayana|sayanadi|baladi|lajjitadi|deeptadi|jagradadi)\b/)) add('techniques/avasthas');
  if (c >= 46 && c <= 65 || test(/\b(dasha|dasa|antardasa|antardasha|pratyantar|sookshma)\b/)) add('techniques/periods');
  if (c === 46 || c === 51 || test(/\b(?:calculation|calculate|working out|method|balance)\b.{0,70}\b(?:dasha|dasa|antardasa)\b/)) add('techniques/periods/calculation');
  if ([47, 48, 49, 50, 65].includes(c)) add('techniques/periods/major_period_effects');
  if (c >= 52 && c <= 60) {
    const lord = ['sun', 'moon', 'mars', 'rahu', 'jupiter', 'saturn', 'mercury', 'ketu', 'venus'][c - 52];
    add(`techniques/periods/antardasa/${lord}_major_period`);
  }
  if (c === 61 || test(/\bpratyantar\b/)) add('techniques/periods/pratyantar');
  if (c === 62 || test(/\bsookshma\b/)) add('techniques/periods/sookshma');
  if (c === 63 || test(/\bprana dasha\b/)) add('techniques/periods/prana');
  if (c === 64) add('techniques/periods/kalachakra_antardasa');
  if (c >= 66 && c <= 72 || test(/\b(ashta ?ka ?varga|rekhas?|bindus?|yoga pinda)\b/)) add('techniques/ashtakavarga');
  const ashtakaChapters = { 66: 'construction', 67: 'trikona_shodhana', 68: 'ekadhipatya_shodhana', 69: 'pinda_sadhana', 70: 'effects', 71: 'longevity', 72: 'aggregational' };
  if (ashtakaChapters[c]) add(`techniques/ashtakavarga/${ashtakaChapters[c]}`);
  if (c === 74 || test(/\bsudarshana chakra\b/)) add('techniques/sudarshana_chakra');
  if (c === 78 || test(/\b(lost horoscopy|query chart|birth details are not known|rectification of birth)\b/)) add('techniques/lost_horoscopy_and_rectification');
  if (test(/\b(nisheka|conception lagna)\b/)) add('techniques/conception_and_birth_time');
  if (test(/\btransits?\b/)) add('techniques/transits');
  if (c === 11) add('houses/judgement_principles');
  if (c >= 12 && c <= 23) add(`houses/${String(c - 11).padStart(2, '0')}`);
  if (c === 24) add('houses/lords_in_houses');
  const houseOrdinals = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
  for (let h = 1; h <= 12; h++) {
    const ordinal = `${h}(?:st|nd|rd|th)`;
    if (test(new RegExp(`\\b(?:${ordinal}|${houseOrdinals[h - 1]})\\s+(?:house|lord|bhava)\\b`))) add(`houses/${String(h).padStart(2, '0')}`);
  }

  if (c === 1) add('foundations/cosmology_and_creation');
  if (c === 2) add('foundations/incarnations');
  if (c === 3) add('foundations/planetary_characters');
  if (c === 4) add('foundations/zodiac');
  if (c === 76) add('foundations/five_elements');
  if (c === 77) add('foundations/three_gunas');
  if (c === 80) add('female_horoscopy');
  if (c === 81) add('health_and_body/physiognomy/women');
  if (c === 82) add('health_and_body/physiognomy/moles_marks_and_signs');
  if (c === 43 || c === 44 || c === 71) add('longevity_and_death');
  if (c === 9 || c === 10 || c >= 85 && c <= 96) add('birth_conditions');
  if (c === 9) add('birth_conditions/evils_at_birth');
  if (c === 10) { add('birth_conditions/cancellation_of_evils'); add('remedies/antidotes_for_birth_evils'); }
  if (c === 83) { add('remedies/previous_birth_curses'); add('children/remedies_and_curses'); }
  if (c === 84) add('remedies/planetary');
  const birthChapter = { 85: 'inauspicious_births', 86: 'amavasya', 87: 'krishna_chaturdashi', 88: 'bhadra_and_inauspicious_yogas', 89: 'nakshatra_birth', 90: 'sankranti', 91: 'eclipses', 92: 'gandanta', 93: 'abhukta_moola', 94: 'jyeshtha_gandanta', 95: 'daughter_after_three_sons', 96: 'unusual_delivery' };
  if (birthChapter[c]) {
    add(`birth_conditions/${birthChapter[c]}`);
    if (c >= 86) add(`remedies/birth_conditions/${birthChapter[c]}`);
  }
  if (c === 97) add('source/conclusion');
  if (!c) add('source/front_matter');
  if (test(/\bpreface\b/)) add('source/prefaces');
  if (test(/\berrata\b/)) add('source/errata');
  if (test(/\b(contents|ch\. details)\b/)) add('source/contents');
  if (test(/\b(notes?|commentary|important note|alternative|another reading|some interpret)\s*:/)) add('source/commentary_and_alternative_readings');
  if (test(/\b(table check|row sampling|merge cell detection|header structure|column count verification|header tsv sanity check|side-by-side table|column mapping)\b/)) add('source/conversion_annotations');
  if (/<table\b/i.test(String(text))) add('source/tables');
  if (test(/\b(illustration|illustrative|speculum|example)\b/)) add('source/examples_and_calculation_tables');
  if (/<page_number>|\bPage \d+/.test(String(text))) add('source/page_markers');
  if (!result.size) add('source/chapter_context');
  // Materialize every ancestor so a caller can enumerate a useful nested
  // index without having to infer parent categories from leaf paths.
  for (const path of [...result]) {
    const parts = path.split('/');
    for (let depth = 1; depth < parts.length; depth++) add(parts.slice(0, depth).join('/'));
  }
  return [...result].sort();
}
