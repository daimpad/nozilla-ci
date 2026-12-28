/* Handlung (HANDLUNG.md): Eine Szene beschreibt, wer was mit welchem Ding tut. Gezeichnet wird in kern/handlung.js;
   hier stehen nur der Aufruf und die Beispiele fürs Portal. */
"use strict";
{
const BEISPIELE = {
  tragen: {"dinge": [{"id": "k", "art": "karton", "x": 620, "text": "ARCHIV"}, {"id": "t", "art": "tisch", "x": 1300}], "figuren": [{"id": "a", "x": 1000}], "tut": [{"wer": "a", "tut": "nimmt", "was": "k"}, {"wer": "a", "tut": "stellt", "auf": "t"}]},
  reichen: {"dinge": [{"id": "b", "art": "blatt", "text": "ANTRAG", "groesse": 1.15}], "figuren": [{"id": "a", "x": 500, "haelt": "b", "blick": "rechts"}, {"id": "c", "x": 1300}], "tut": [{"wer": "a", "tut": "reicht", "wem": "c"}, {"wer": "c", "tut": "zeigt", "vor": true}]},
  schreiben: {"dinge": [{"id": "t", "art": "tafel", "x": 1000, "groesse": 1.1}], "figuren": [{"id": "a", "x": 300}], "tut": [{"wer": "a", "tut": "schreibt", "auf": "t", "text": "WOZU?"}]},
  schalter: {"buehne": "zimmer", "dinge": [{"id": "tr", "art": "tresen", "x": 1150}, {"id": "b", "art": "blatt", "text": "ANTRAG", "groesse": 1.15}], "figuren": [{"id": "a", "x": 1150, "hinter": "tr"}, {"id": "k", "x": 450, "haelt": "b", "blick": "rechts", "aussehen": ["dutt"]}], "tut": [{"wer": "k", "tut": "legt", "auf": "tr", "x": 1020}, {"wer": "a", "tut": "nimmt", "was": "b"}, {"wer": "a", "tut": "zeigt", "vor": true}, {"wer": "a", "tut": "nickt"}]},
  giessen: {"buehne": "zimmer", "dinge": [{"id": "p", "art": "pflanze", "x": 760, "werte": {"wachs": 0.3}}, {"id": "k", "art": "giesskanne"}], "figuren": [{"id": "a", "x": 1500, "blick": "links", "haelt": "k"}], "tut": [{"wer": "a", "tut": "giesst", "auf": "p"}, {"wer": "p", "tut": "aendert", "werte": {"wachs": 1}, "mit": true, "dauer": 60}, {"wer": "a", "tut": "freut"}]},
  legen: {"sicht": "nah", "buehne": "tisch", "dinge": [{"id": "a", "art": "karte", "x": 560, "y": 420, "text": "RAUM"}, {"id": "b", "art": "karte", "x": 1180, "y": 420, "text": "KURS", "rueck": "FREI"}], "tut": [{"wer": "hand", "tut": "legt", "was": "a"}, {"wer": "hand", "tut": "legt", "was": "b"}, {"wer": "hand", "tut": "dreht_um", "was": "b"}]},
  stempeln: {"sicht": "nah", "buehne": "tisch", "dinge": [{"id": "a", "art": "blatt", "x": 960, "y": 560, "groesse": 1.7, "text": "ANTRAG"}], "tut": [{"wer": "hand", "tut": "stempelt", "auf": "a", "text": "OK"}, {"wer": "hand", "tut": "reisst", "was": "a"}]},
  notieren: {"sicht": "nah", "buehne": "tisch", "dinge": [{"id": "a", "art": "blatt", "x": 900, "y": 520, "groesse": 1.8, "leer": true}], "tut": [{"wer": "hand", "tut": "schreibt", "auf": "a", "text": "Wer macht was?"}]},
  einpacken: {"sicht": "nah", "buehne": "kante", "dinge": [{"id": "k", "art": "karton", "x": 1300, "groesse": 1.1, "werte": {"offen": 1}, "text": "ALT"}, {"id": "z", "art": "zettel", "x": 500, "y": 300, "text": "HEUTE"}], "tut": [{"wer": "hand", "tut": "nimmt", "was": "z"}, {"wer": "hand", "tut": "legt", "in": "k"}, {"wer": "hand", "tut": "schliesst", "was": "k"}]},
  collage: {"dinge": [{"id": "b", "art": "blatt", "text": "ANTRAG", "groesse": 1.15}], "figuren": [{"id": "a", "x": 560, "haelt": "b", "blick": "rechts"}, {"id": "c", "x": 1300, "blick": "links", "collage": "riese"}], "tut": [{"wer": "a", "tut": "reicht", "wem": "c"}, {"wer": "c", "tut": "geht", "x": 1500, "blick": "links"}, {"wer": "c", "tut": "liest", "dauer": 24}, {"wer": "c", "tut": "sagt", "text": "NEIN", "bleibt": true}, {"wer": "a", "tut": "schaut", "wem": "c", "miene": "ratlos"}]}
};
let svg, H, stand;
EFFEKTE.handlung = {
  n: 300, varianten: {"tragen": "Karton auf den Tisch stellen", "reichen": "Blatt reichen und vorzeigen", "schreiben": "Auf die Tafel schreiben", "schalter": "Antrag am Schalter", "giessen": "Pflanze gießen", "legen": "Karten legen und umdrehen", "stempeln": "Stempeln und zerreißen", "notieren": "Mit der großen Hand schreiben", "einpacken": "Zettel in den Karton", "collage": "Antrag an eine Collagefigur"},
  baue(el, variante, o = {}) { stand = -1; H = HANDLUNG.plane({ kennung: variante || "h", ...(o.stueck || BEISPIELE[variante] || BEISPIELE.tragen) }, o.zeiten || {}); el.innerHTML = H.defs; svg = H.defs ? neu(el, "") : el; },
  zeige(f) { const b = Math.min(f, H.n - 1); if (b !== stand) svg.innerHTML = H.bild(b); stand = b; }
};
}
