/* Makes js/wordsmith-words.js. Run inside boggle.html with js/wordless-words.js loaded and tools/wordsmith/word-frequency.txt present
   (one "word score" per line: how often a word turns up in about 80 Project Gutenberg books and our own quiz pages):  await wwWords()
   Starts from the Boggle word list, takes out Roman numerals, abbreviations and slurs, adds the 2-letter words and missing 3-letter ones,
   and gives every word a grade: 1 everyday ... 5 only dictionary lovers know it, 6 = rude (you may play it, the computer never does). */
window.wwWords = async () => {
  const L = s => s.trim().split(/\s+/);
  const s = BOGGLE_PACKED; let prev = '', i = 0; const all = [];
  while (i < s.length){ const k = s.charCodeAt(i++) - 65; let j = i; while (j < s.length && s[j] >= 'a') j++; prev = prev.slice(0, k) + s.slice(i, j); all.push(prev); i = j; }
  const F = {}; (await (await fetch('tools/wordsmith/word-frequency.txt')).text()).split('\n').forEach(l => { const [a, n] = l.split(' '); F[a] = +n; });
  const roman = /^m*(cm|cd|d?c{0,3})(xc|xl|l?x{0,3})(ix|iv|v?i{0,3})$/;
  const out = new Set(L(`abb abl abr acc adj adv agr aka alg alk amt ann ans arr att aud aux avg avn bul cal cen cir cit civ com cyl deg dec dep der dir div doz dpi emf enc enl esp etc exc exp exr ext fac fec fil fol foo fwy ger gov gro gyp hoc hwy inc ind inf int inv isl lin lur min mun obb obj obs opp org reg riv rte sci sem sig soc sym typ uhf ult usu val var viz wog yid yrs
    abbr acct acpt actg adjt advt agcy assn asst attn atty auth avdp bact bibl biog biol bkcy btry capt chem chge coly comm conc cong conj corp corr dded decd decl dept diag diam dict dipl dlvy eccl ecol econ educ encl ency engr exch excl geod geog geol geom govt hgwy hist hosp imit impf impv incl incr init insp inst intr invt lect mdse milf misc mkay mtge natl obdt ordn orig phys pizz pkwy plur pref prob proc pron prov psia psid publ recd refl rept resp retd rheo rhet secy stge subj supp supt surg surv syst terf ttys typw univ vulg wkly xref yids wogs
    abbrev approx assoc attrib baguio belga boheme comdg constr contd contr distr equiv imperf indef indign induc inorg instr interj irreg jurisp manuf mgmt petrog recept redupl regex regexp regexps specif superl suppl teleg therap topog transf transl transp whsle ioctl warez abmho abohm geneva
    coon coons dago dagos dagoes darky darkies pickaninny pickaninnies squaw squaws wetback wetbacks negro negroes negroid negroids niggaz goyim shiksa shiksas mulatto mulattos mulattoes sambo sambos gringo gringos kaffir kaffirs gypsy gypsies retard retards nance nances fag fags tranny trannies`));
  const two = {1: L('ad ah am an as at ax be by do eh go ha he hi ho id if in is it ma me my no of oh ok on or ox pa pi so to uh um up us we ya yo'),
    3: L('aa ab ae ai al ar aw ba bi bo da de ed el em en er es ex ew fa hm jo ka ki la li lo mi mm mu na ow pe qi re sh ta te ti un xi xu ye za'), 5: L('ag ay ef fe gi ne nu od oe oi om op os oy po si ut wo')};
  const three = L(`aal aas adz ail ani ars auf ays bam bos bys cay cwm dal deb dee dex dit ebb efs ehs eld ell ems eng ers ess eth feh fet foh fon gae gar ged ghi gnu gox grr hao hin hun hup ich ids jeu jin joe jow jus kae kas khi kir koi kos kue lah las lum mae mib nam noh nth oca oes ohs ons oot ose pam pas pee pia pst psi pur qat qis rai ras rax rei ret rif sab sae sau sei som suk suq tae tao tas tav tet tis tor twa ugs uke umm ums urb urd urp uta uts vau vav vaw vid vig vox vug wab wae wap waw wha wis wos wye wyn xis yar yay yod yom zag zas zek zep zin`);
  const rude = /^(fuck|shit|bullshit|cunt|cocksuck|dickhead|asshole|slut|whor|wank|twat|rape[drs]?$|rapist|raping|porn|tits?$|pussy$|pussies$|anus|anal$|vagin|penis|dildo|boner|cum$|queers?$|homos?$|jew$|jews$|goys?$|dicks?$|cocks?$|arse|bitch|bastard|turds?$|poof|clits?$|semen|crap(s|py|ped|per|ping)?$|piss|boobs?$|nymphos?$|retarded|orgy|orgies|dykes?$|lesb|nazi|hitler)/;
  const list = [...new Set(all.filter(w => !out.has(w) && (!roman.test(w) || w === 'mix')).concat(three, ...Object.values(two)))].sort();
  const rank = {}; list.filter(w => F[w]).sort((a, b) => F[b] - F[a]).forEach((w, n) => rank[w] = n);
  const easy = new Set(); for (const n of [3, 4, 5, 6]) for (let k = 0; k < WL_A[n].length; k += n) easy.add(WL_A[n].slice(k, k + n));
  const grade = w => { if (rude.test(w)) return 6; for (const g in two) if (two[g].includes(w)) return +g; if (easy.has(w)) return 1; const r = rank[w]; return r == null ? 5 : r < 3200 ? 1 : r < 10500 ? 2 : r < 24000 ? 3 : 4; };
  let o = '', p = ''; const n = {};
  for (const w of list){ let k = 0; while (k < p.length && k < w.length && p[k] === w[k]) k++; const g = grade(w); n[g] = (n[g] || 0) + 1; o += String.fromCharCode(65 + k) + w.slice(k) + (g === 5 ? '' : g); p = w; }
  const txt = '// Word list for Wordsmith, made by tools/wordsmith/makewords.js (don\'t edit by hand). A capital letter says how many letters a word shares with the one before it;\n// the number after a word is its grade: 1 everyday, 2, 3, 4, none = 5 rare, 6 = rude (allowed, but the computer never plays it).\nconst WW_PACKED = "' + o + '";\n';
  await fetch('/__save?name=wordsmith-words.js', {method: 'POST', body: new Blob([txt])});
  return JSON.stringify([list.length, n, txt.length, list.filter(w => grade(w) === 2).filter((w, i) => i % 300 === 0).join(' '), list.filter(w => grade(w) === 4).filter((w, i) => i % 900 === 0).join(' ')]);
};
