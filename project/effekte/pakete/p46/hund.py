"""Der Hund des CI (scripts/build-tiere.py) für das Motiv „Stöckchen holen“: Lauf, Maul und Miene kommen von dort."""
import importlib.util
import os
import sys
CI = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + "/../../../..")
sys.path[:0] = [CI + "/scripts", CI + "/scripts/wesen"]
_s = importlib.util.spec_from_file_location("build_tiere", CI + "/scripts/build-tiere.py")
BT = importlib.util.module_from_spec(_s)
_s.loader.exec_module(BT)


def hund(miene="offen", lauf=None, schwanz=0, maul=None):
    """lauf: (Phase 0 … 1, "trab" oder "galopp") oder None im Stand; maul: 0 zu … 1 weit offen, sonst nach der Miene"""
    return BT.mit_regung(lambda g: BT.hund_bild(g, maul=maul, lauf=lauf, schwanz=schwanz), miene=miene)
