"""Geänderte Tierzeichnungen aus nozilla-ci (scripts/build-tiere.py) für die Fassungen.

Wird von fassungen.py im Namensraum von build-tiere.py ausgeführt. data-ohne-unterlage: das Teil
bekommt im Stil „Umriss allein“ keine kräftige Unterlage, es behält seinen Umriss von 2,5.
"""


def katze(g=False):
    """Wie im CI; die Beine ohne Unterlage, damit sie im Stil „Umriss allein“ nicht dick werden (Anmerkung 18.12.);
    Schnurrhaare auf beiden Seiten (Anmerkung 11:29); Schwanz dünner (Anmerkung 16:18)."""
    beine = figur.glied([(-16, -20), (-17, -2)], 5, 1) + figur.glied([(9, -20), (10, -2)], 5, 1)
    beine += figur.glied([(-11, -20), (-11, -2)], 5, 1) + figur.glied([(13, -20), (14, -2)], 5, 1)
    s = f'<g data-ohne-unterlage="1">{beine}</g>'
    # Anmerkung 16:18: Schwanz dünner
    s += regt("schwanz", teil("M-21,-27 C-29.5,-29 -33,-36 -31,-46 C-30.5,-48.8 -28,-48.8 -28.2,-46 "
                              "C-29.8,-38 -26,-32.5 -19.5,-30.5 Z"),
              drehen=(-20, -28, 14))
    s += flaeche("M-23,-25 C-23,-32 -18,-36 -10,-36 C-2,-36 6,-35 12,-33 "
                 "C17,-28 15,-20 8,-18 C2,-17 -8,-19 -14,-18 C-20,-18 -23,-20 -23,-25 Z", g)
    s += teil("M8,-38 L8.5,-51 Q9,-54.5 11.5,-52.5 L16,-46 C19,-47 23,-47 26,-46 "
              "L30.5,-52.5 Q33,-54.5 33,-51 L33,-38 "
              "C33,-31 28,-28 21,-28 C14,-28 8,-31 8,-38 Z")
    s += auge(17, -40, 1.7) + auge(26, -40, 1.7)
    s += f'<path d="M20,-35.5 L23,-35.5 L21.5,-33.8 Z" fill="{INK}" stroke="{INK}" stroke-width="1.2" stroke-linejoin="round"/>'
    s += linie("M18,-33 C19.5,-31.5 21.5,-32 21.5,-33.8 C21.5,-32 23.5,-31.5 25,-33")
    s += linie("M28,-35 L35,-36 M28,-33 L35,-32", 1.4)
    # Anmerkung 11:29: Schnurrhaare auch links (gespiegelt um die Gesichtsmitte 21,5, enden in der Kopfkante)
    s += linie("M15,-35 L9.5,-35.8 M15,-33 L9.5,-32.2", 1.4)
    return s, (-35, -56, 38, 3)


def hund(g=False):
    """Wie im CI; Anmerkung 11:30: das Ohr hat im flächigen Stil einen weißen Umriss (Marke weisskontur)."""
    s = figur.glied([(-19, -26), (-22, -2)], 6, 1) + figur.glied([(11, -26), (12, -2)], 6, 1)
    s += figur.glied([(-14, -26), (-15, -2)], 6, 1) + figur.glied([(17, -26), (18, -2)], 6, 1)
    s += regt("schwanz", teil("M-26,-38 C-32,-41 -35,-48 -33,-54 C-32,-57 -29,-56 -29,-53 C-30,-48 -28,-43 -24,-40 Z"),
              drehen=(-25, -39, 22))
    s += flaeche("M-26,-40 C-18,-42 -4,-41 8,-40 C12,-40 15,-42 17,-46 C19,-54 25,-59 32,-58 "
                 "C36,-57 38,-54 40,-51 L46,-49 C48,-48 48,-44 45,-43 L36,-41 "
                 "C32,-40 28,-38 26,-34 C24,-28 22,-22 16,-20 C8,-19 -2,-23 -12,-22 "
                 "C-22,-21 -28,-25 -28,-32 C-28,-36 -28,-38 -26,-40 Z", g)
    s += '<g data-weisskontur="1">' + teil("M27,-56 C23,-55 21,-50 22,-44 C23,-41 26,-41 27,-44 C28,-48 29,-52 31,-56 Z") + '</g>'
    s += punkt(46, -47, 2.2) + auge(34.5, -52, 1.8)
    s += linie("M38,-43 C40,-42.5 42,-43 43,-44", 1.5)
    return s, (-37, -62, 50, 3)
