// Rule-based Roman Urdu -> Urdu fallback (used when a word is not in the dictionary).
(() => {
  const DIGRAPH = { chh:"چھ", kh:"خ", gh:"غ", sh:"ش", ch:"چ", zh:"ژ", bh:"بھ", ph:"پھ", th:"تھ",
    jh:"جھ", dh:"دھ", Th:"ٹھ", Dh:"ڈھ", Rh:"ڑھ" };
  const LETTER = { b:"ب", p:"پ", t:"ت", T:"ٹ", j:"ج", c:"ک", d:"د", D:"ڈ", r:"ر", R:"ڑ", z:"ز", Z:"ض",
    s:"س", S:"ص", f:"ف", q:"ق", k:"ک", g:"گ", l:"ل", m:"م", n:"ن", N:"ں", v:"و", w:"و", x:"کس",
    y:"ی", h:"ہ", H:"ح", A:"ع", "'":"ع" };
  // cluster -> [word start, middle, word end]
  const VOWEL = { aa:["آ","ا","ا"], a:["ا","","ا"], ee:["ای","ی","ی"], ii:["ای","ی","ی"], i:["ا","","ی"],
    oo:["او","و","و"], uu:["او","و","و"], u:["ا","","و"], o:["او","و","و"],
    ai:["ای","ی","ے"], ae:["ای","ی","ے"], au:["او","و","و"], ao:["او","او","او"], e:["ای","ی","ے"] };
  const VRE = /^(aa|ai|ae|au|ao|ee|ii|oo|uu|a|e|i|o|u)/;

  function romanToUrdu(input) {
    let w = String(input).replace(/[^A-Za-z']/g, "");
    if (!w) return "";
    w = w[0].toLowerCase() + w.slice(1);           // sentence-start capital is not a special letter
    let out = "", i = 0;
    while (i < w.length) {
      const rest = w.slice(i);
      if (i > 0 && /^[ae]y$/.test(rest)) { out += "ے"; break; }
      const v = VRE.exec(rest);
      if (v) {
        const end = i + v[1].length >= w.length;
        out += VOWEL[v[1]][i === 0 ? 0 : end ? 2 : 1];
        i += v[1].length;
        continue;
      }
      const d = DIGRAPH[rest.slice(0, 3)] ? 3 : DIGRAPH[rest.slice(0, 2)] ? 2 : 0;
      if (d) { out += DIGRAPH[rest.slice(0, d)]; i += d; }
      else { out += LETTER[rest[0]] ?? ""; i++; }
    }
    return out;
  }
  globalThis.UT = Object.assign(globalThis.UT || {}, { romanToUrdu });
})();
