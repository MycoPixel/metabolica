#!/usr/bin/env python3
"""Atom-balance check for every reaction step in src/data/*.json.

For each step it counts C, N, O, P and S (hydrogen and charge are ignored: the SMILES are
drawn for display, not protonation-state accurate) on the substrate and product sides,
multiplied by the stoichiometric `multiplier`, and then tries to close the difference using
only species that the data deliberately leaves implicit:

  * the phosphoryl group moved by ATP <-> ADP (from `atp_change`),
  * ATP -> AMP + PPi (when `atpBadgeOverride` names AMP/PPi: no net phosphoryl transfer; GTP/GDP
    overrides still move a phosphoryl group),
  * H2O, Pi, PPi, NH3 and the thiol of CoA-SH / ACP-SH (the wildcard groups "*" that stand for
    the rest of CoA, ACP, UDP… are not counted; a thiol may be gained or lost only as often as the
    number of wildcard groups differs between the two sides).

Steps flagged `transport` must have identical substrate and product sets.
CO2 must be drawn explicitly (it carries a carbon students trace), so a step that only balances by
an invisible CO2 is an error. Free Pi / PPi may be released but not taken up, except in the few steps where phosphate really is a
substrate (listed under "phosphate_as_substrate" in scripts/balance-known.json): otherwise a
phosphorylation with a forgotten ATP would balance through free Pi.
Anything that cannot be closed is an error unless it is listed under "exceptions" in that file
(with a reason), so the list of known simplifications is explicit and reviewable.

Usage:  python3 scripts/check-balance.py [--report]
Needs:  pip install rdkit
"""
import itertools
import json
import sys
from collections import Counter
from fractions import Fraction
from pathlib import Path

try:
    from rdkit import Chem, RDLogger
except ImportError:  # pragma: no cover
    sys.exit("check-balance: RDKit is required (pip install rdkit)")

RDLogger.DisableLog("rdApp.*")
ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src" / "data"
ELEMENTS = ("C", "N", "O", "P", "S")
SYM = {6: "C", 7: "N", 8: "O", 15: "P", 16: "S"}

PO3 = Counter({"P": 1, "O": 3})
# (name, atoms) species that may be gained or lost implicitly (in whole numbers).
EXTRAS = [
    ("H2O", Counter({"O": 1})),
    ("Pi", Counter({"P": 1, "O": 4})),
    ("PPi", Counter({"P": 2, "O": 7})),
    ("CO2", Counter({"C": 1, "O": 2})),
    ("NH3", Counter({"N": 1})),
]
RANGE = {"H2O": range(-3, 4), "Pi": range(-2, 3), "PPi": range(-1, 2), "CO2": range(-2, 3), "NH3": range(-2, 3)}


def atoms(smiles):
    mol = Chem.MolFromSmiles(smiles)
    if mol is None:
        raise ValueError(f"RDKit cannot parse {smiles!r}")
    c = Counter()
    wild = 0
    for a in mol.GetAtoms():
        n = a.GetAtomicNum()
        if n == 0:
            wild += 1
        elif n in SYM:
            c[SYM[n]] += 1
    return c, wild, Chem.MolToSmiles(mol)


def side(mols):
    total, wild, canon = Counter(), 0, Counter()
    for m in mols:
        mult = m.get("multiplier", 1)
        c, w, s = atoms(m["smiles"])
        for k, v in c.items():
            total[k] += v * mult
        wild += w * mult
        canon[s] += mult
    return total, wild, canon


def _is_ampppi(step):
    """True for steps whose ATP is cleaved to AMP + PPi (no net phosphoryl transfer)."""
    ov = step.get("atpBadgeOverride")
    if not ov:
        return False
    labels = [b["label"] for b in ov["substrates"] + ov["products"]]
    return any("AMP" in l or "PPi" in l for l in labels)


def residual(step):
    s, sw, _ = side(step["substrates"])
    p, pw, _ = side(step["products"])
    wild_diff = abs(sw - pw)
    diff = Counter()
    for k in ELEMENTS:
        diff[k] = p[k] - s[k]
    if not _is_ampppi(step):
        n = step.get("atp_change", 0)
        for k, v in PO3.items():
            diff[k] += n * v  # see module docstring
    return diff, wild_diff


# Cost of using each implicit species when several solutions exist: prefer the plainest one.
WEIGHT = {"H2O": 1, "Pi": 1, "CO2": 1, "NH3": 1, "PPi": 3, "HS-group": 1}


def close(diff, wild_diff, pi_substrate=False):
    """Cheapest set of implicit extras that balances `diff`, or None.

    "HS-group" is the thiol of CoA-SH / ACP-SH: it may be gained or lost only as many times as
    the number of wildcard groups differs between the two sides of the equation.
    """
    best = None
    extras = EXTRAS + [("HS-group", Counter({"S": 1}))]
    ranges = dict(RANGE, **{"HS-group": range(-wild_diff, wild_diff + 1)})
    if not pi_substrate:
        # Inorganic phosphate may be released (hydrolysis, transfer from ATP) but not silently taken up:
        # a "phosphorylation" that balances only by consuming free Pi is missing its ATP.
        ranges["Pi"] = range(0, 3)
        ranges["PPi"] = range(0, 2)
    names = [e[0] for e in extras]
    for combo in itertools.product(*(ranges[n] for n in names)):
        d = Counter(diff)
        for (n, atoms_), k in zip(extras, combo):
            for el, v in atoms_.items():
                d[el] += k * v
        if all(d[e] == 0 for e in ELEMENTS):
            cost = sum(abs(k) * WEIGHT[n] for n, k in zip(names, combo))
            if best is None or cost < best[0]:
                best = (cost, dict(zip(names, combo)))
    return None if best is None else best[1]


def carbon_count(smiles):
    mol = Chem.MolFromSmiles(smiles)
    return sum(1 for a in mol.GetAtoms() if a.GetAtomicNum() == 6)


def tokens(label):
    return [t.strip() for t in label.split("/") if t.strip()]


def check_carbon_labels(step):
    """Problems with the optional `carbonLabels` tracing of one step (empty list if fine).

    Each label array must have one entry per C atom, in SMILES order. If every carbon-containing
    molecule of the step is labelled, the carbons must be conserved: the labels on the substrate
    side and on the product side must be the same multiset. A plain label counts once per copy of the molecule (its multiplier); "a/b" shares the carbon
    equally between a and b (the two halves of a x2 molecule, or the two equivalent ends of a symmetric
    molecule such as succinate), so on a x2 molecule it counts once for each of a and b.
    """
    problems = []
    mols = step["substrates"] + step["products"]
    for m in mols:
        if "carbonLabels" in m and len(m["carbonLabels"]) != carbon_count(m["smiles"]):
            problems.append(f"{m['name']}: {len(m['carbonLabels'])} carbonLabels for {carbon_count(m['smiles'])} carbon atoms")
    if problems or not any("carbonLabels" in m for m in mols):
        return problems
    carbon_mols = [m for m in mols if carbon_count(m["smiles"]) > 0]
    if any("carbonLabels" not in m for m in carbon_mols):
        return problems  # partly labelled (carbon enters or leaves from outside the traced skeleton): not checked

    def bag(ms):
        c = Counter()
        for m in ms:
            for lab in m.get("carbonLabels", []):
                ts = tokens(lab)
                for t in ts:
                    # "a/b" shares the carbon equally between a and b (two halves of a x2 molecule,
                    # or the two equivalent ends of a symmetric molecule such as succinate)
                    c[t] += Fraction(m.get("multiplier", 1), len(ts))
        return c

    sub, pro = bag(step["substrates"]), bag(step["products"])
    if sub != pro:
        problems.append(f"carbon labels are not conserved: substrates {dict(sorted(sub.items()))} vs products {dict(sorted(pro.items()))}")
    return problems


def check(data_dir, known, pi_substrate=()):
    """Return (errors, warnings, checked, used_known) for every pathway JSON in data_dir."""
    errors, warnings, used, checked = [], [], set(), 0
    for f in sorted(Path(data_dir).glob("*.json")):
        pw = json.loads(f.read_text())
        for step in pw.get("steps", []):
            if step.get("specialContent") or (not step.get("products") and not step.get("substrates")):
                continue
            key = f"{pw['id']}:{step['id']}"
            checked += 1
            problem = None
            for lp in check_carbon_labels(step):
                errors.append(f"{key} ({step['name']}): {lp}")
            try:
                if step.get("transport"):
                    _, _, a = side(step["substrates"])
                    _, _, b = side(step["products"])
                    if a != b:
                        problem = f"transport step must carry the same molecules on both sides ({dict(a)} vs {dict(b)})"
                else:
                    diff, wild_diff = residual(step)
                    sol = close(diff, wild_diff, key in pi_substrate)
                    if sol is None:
                        problem = "cannot be balanced by H2O/Pi/PPi/NH3/phosphoryl transfer/CoA-SH; residual " + str(
                            {k: v for k, v in diff.items() if v}
                        )
                    elif sol.get("CO2"):
                        # CO2 (or bicarbonate) is a carbon atom students are asked to track: draw it.
                        problem = f"CO2 {'released' if sol['CO2'] > 0 else 'consumed'} x{abs(sol['CO2'])} is not drawn as a molecule"
            except ValueError as e:
                problem = str(e)
            if problem:
                if key in known:
                    used.add(key)
                else:
                    errors.append(f"{key} ({step['name']}): {problem}")
    for k in sorted(set(known) - used):
        errors.append(f"balance-known.json lists {k}, but that step now balances (or no longer exists): remove it")
    return errors, warnings, checked, used


# Labels that can reach the "Open in EnlaceCraft" link as cofactor badges (src/lib/cofactors.ts)
BASE_BADGE_LABELS = ["ADP", "ATP", "NAD\u207a", "NADH", "FAD", "FADH\u2082", "NADP\u207a", "NADPH"]


def check_cofactor_structures(data_dir, table_path):
    """src/data/shared/cofactorStructures.json: every badge label a step can show has a structure, each SMILES
    parses, and its C/N/O/P/S counts match the declared ones (so a typo in a 100-character NAD SMILES is caught)."""
    errors = []
    table = json.loads(Path(table_path).read_text()).get("structures", {})
    needed = set(BASE_BADGE_LABELS)
    for f in sorted(Path(data_dir).glob("*.json")):
        for st in json.loads(f.read_text()).get("steps", []):
            o = st.get("atpBadgeOverride") or {}
            for side in ("substrates", "products"):
                needed.update(x["label"] for x in o.get(side, []))
    for label in sorted(needed - set(table)):
        errors.append(f"cofactorStructures.json: no structure for badge label {label!r}")
    for label, entry in table.items():
        mol = Chem.MolFromSmiles(entry["smiles"])
        if mol is None:
            errors.append(f"cofactorStructures.json: {label}: SMILES does not parse")
            continue
        got = dict(Counter(a.GetSymbol() for a in mol.GetAtoms() if a.GetSymbol() in "CNOPS"))
        if got != entry["atoms"]:
            errors.append(f"cofactorStructures.json: {label}: atoms {got} do not match declared {entry['atoms']}")
    return errors


def main():
    kp = ROOT / "scripts" / "balance-known.json"
    cfg = json.loads(kp.read_text()) if kp.exists() else {}
    errors, warnings, checked, used = check(DATA, cfg.get("exceptions", {}), cfg.get("phosphate_as_substrate", {}))
    errors += check_cofactor_structures(DATA, ROOT / "src" / "data" / "shared" / "cofactorStructures.json")
    for e in errors:
        print("error   ", e)
    print(f"balance: checked {checked} steps, {len(errors)} error(s), {len(used)} known exception(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
