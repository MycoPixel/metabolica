"""Tests for scripts/check-balance.py: run with  python3 -m unittest scripts/test_check_balance.py -v

The checker is only useful if it fails when it should, so these build tiny pathways in a
temporary folder and check both directions (balanced -> passes, broken -> reported).
"""
import copy
import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("check_balance", Path(__file__).with_name("check-balance.py"))
cb = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cb)

M = lambda name, smiles, **kw: {"name": name, "smiles": smiles, **kw}
GLC = M("Glucose", "OCC1OC(O)C(O)C(O)C1O")
G6P = M("Glucose-6-phosphate", "OCC1OC(O)C(O)C(O)C1OP(=O)(O)O")
HK = {"id": 2, "name": "Hexokinase", "substrates": [GLC], "products": [G6P], "atp_change": -1}


def run(steps, known=None, pi=()):
    with tempfile.TemporaryDirectory() as d:
        (Path(d) / "x.json").write_text(json.dumps({"id": "x", "steps": steps}))
        return cb.check(d, known or {}, pi)


class BalanceTests(unittest.TestCase):
    def test_balanced_kinase_passes(self):
        errors, _, checked, _ = run([HK])
        self.assertEqual((errors, checked), ([], 1))

    def test_missing_atp_change_is_caught(self):
        bad = copy.deepcopy(HK)
        bad["atp_change"] = 0  # a phosphate appears from nowhere
        errors, _, _, _ = run([bad])
        self.assertEqual(len(errors), 1)

    def test_wrong_carbon_count_is_caught(self):
        bad = copy.deepcopy(HK)
        bad["products"] = [M("Glucose-6-phosphate", "CCCCCCCOC1OC(O)C(O)C(O)C1OP(=O)(O)O")]  # extra carbons
        errors, _, _, _ = run([bad])
        self.assertEqual(len(errors), 1)

    def test_multiplier_is_respected(self):
        two = copy.deepcopy(HK)
        two["substrates"][0]["multiplier"] = 2
        two["atp_change"] = -2
        errors, _, _, _ = run([two])
        self.assertEqual(len(errors), 1)  # products are not doubled
        two["products"][0]["multiplier"] = 2
        errors, _, _, _ = run([two])
        self.assertEqual(errors, [])

    def test_hydrolysis_closes_with_water_and_phosphate(self):
        step = {"id": 3, "name": "G6Pase", "substrates": [G6P], "products": [GLC], "atp_change": 0}
        errors, _, _, _ = run([step])
        self.assertEqual(errors, [])

    def test_coa_thiol_only_allowed_when_groups_differ(self):
        thiolase = {
            "id": 4, "name": "Thiolase",
            "substrates": [M("Acetoacetyl-CoA", "CC(=O)CC(=O)S*")],
            "products": [M("Acetyl-CoA", "CC(=O)S*", multiplier=2)],
            "atp_change": 0,
        }
        self.assertEqual(run([thiolase])[0], [])
        # A free sulfur appearing with no change in wildcard groups must not be excused
        bad = {"id": 5, "name": "Cysteine from nowhere", "substrates": [M("Ser", "NC(CO)C(=O)O")], "products": [M("Cys", "NC(CS)C(=O)O")], "atp_change": 0}
        self.assertEqual(len(run([bad])[0]), 1)

    def test_transport_must_not_change_the_molecule(self):
        ok = {"id": 6, "name": "Carrier", "transport": True, "substrates": [GLC], "products": [GLC], "atp_change": 0}
        self.assertEqual(run([ok])[0], [])
        bad = dict(ok, products=[G6P])
        self.assertEqual(len(run([bad])[0]), 1)

    def test_atp_to_amp_override_moves_no_phosphoryl_group(self):
        ov = {"substrates": [{"label": "ATP", "multiplier": 1}], "products": [{"label": "AMP", "multiplier": 1}, {"label": "PPi", "multiplier": 1}]}
        step = {"id": 7, "name": "Ligase", "substrates": [M("Acetate", "CC(=O)O")], "products": [M("Acetyl-CoA", "CC(=O)S*")], "atp_change": -2, "atpBadgeOverride": ov}
        self.assertEqual(run([step])[0], [])

    def test_known_exception_is_honoured_and_stale_ones_are_reported(self):
        bad = copy.deepcopy(HK)
        bad["atp_change"] = 0
        self.assertEqual(run([bad], {"x:2": "reason"})[0], [])
        errors, _, _, _ = run([HK], {"x:2": "reason"})  # step balances: exception is stale
        self.assertEqual(len(errors), 1)
        self.assertIn("remove it", errors[0])

    def test_invisible_co2_is_an_error_until_drawn(self):
        decarb = {"id": 8, "name": "Decarboxylase", "substrates": [M("Isocitrate-like", "OC(=O)CC(=O)C(=O)O")], "products": [M("Pyruvate", "CC(=O)C(=O)O")], "atp_change": 0}
        errors, _, _, _ = run([decarb])
        self.assertEqual(len(errors), 1)
        self.assertIn("CO2", errors[0])
        decarb["products"].append(M("CO2", "O=C=O"))
        self.assertEqual(run([decarb])[0], [])

    def test_phosphate_uptake_needs_an_explicit_allowance(self):
        bad = copy.deepcopy(HK)
        bad["atp_change"] = 0
        self.assertEqual(len(run([bad])[0]), 1)  # would balance with free Pi, which is not allowed
        self.assertEqual(run([bad], pi={"x:2": "demo"})[0], [])

    def test_carbon_labels_length_and_conservation(self):
        ok = copy.deepcopy(HK)
        ok["substrates"][0]["carbonLabels"] = list("123456")
        ok["products"][0]["carbonLabels"] = list("123456")
        self.assertEqual(run([ok])[0], [])
        short = copy.deepcopy(ok)
        short["products"][0]["carbonLabels"] = list("12345")
        self.assertIn("carbonLabels for", " ".join(run([short])[0]))
        lost = copy.deepcopy(ok)
        lost["products"][0]["carbonLabels"] = list("123455")  # carbon 6 became a second 5
        self.assertIn("not conserved", " ".join(run([lost])[0]))

    def test_dual_labels_on_a_doubled_molecule(self):
        two = {"id": 9, "name": "Isomerase x2", "atp_change": 0,
               "substrates": [M("G3P", "O=CC(O)COP(=O)(O)O", multiplier=2, carbonLabels=["3/4", "2/5", "1/6"])],
               "products": [M("G3P", "O=CC(O)COP(=O)(O)O", multiplier=2, carbonLabels=["3/4", "2/5", "1/6"])]}
        self.assertEqual(run([two])[0], [])
        two["products"][0]["carbonLabels"] = ["3/4", "2/5", "1/5"]
        self.assertIn("not conserved", " ".join(run([two])[0]))

    def test_symmetric_molecule_shares_labels_between_its_two_ends(self):
        succ = [M("Succinate", "OC(=O)CCC(=O)O", carbonLabels=["3/a1", "2/a2", "2/a2", "3/a1"])]
        fum = [M("Fumarate", "OC(=O)C=CC(=O)O", carbonLabels=["3/a1", "2/a2", "2/a2", "3/a1"])]
        step = {"id": 10, "name": "SDH", "atp_change": 0, "substrates": succ, "products": fum}
        self.assertEqual(run([step])[0], [])
        # an unscrambled molecule holds the same four carbons, so it is also accepted ...
        step["products"] = [M("Fumarate", "OC(=O)C=CC(=O)O", carbonLabels=["3", "2", "a2", "a1"])]
        self.assertEqual(run([step])[0], [])
        # ... but a duplicated carbon is not
        step["products"] = [M("Fumarate", "OC(=O)C=CC(=O)O", carbonLabels=["3", "2", "a2", "a2"])]
        self.assertIn("not conserved", " ".join(run([step])[0]))

    def test_real_data_passes(self):
        cfg = json.loads((cb.ROOT / "scripts" / "balance-known.json").read_text())
        errors, _, checked, _ = cb.check(cb.DATA, cfg["exceptions"], cfg["phosphate_as_substrate"])
        self.assertEqual(errors, [])
        self.assertGreater(checked, 100)


class CofactorStructureTests(unittest.TestCase):
    def table(self, **entries):
        d = tempfile.mkdtemp()
        p = Path(d) / "cofactorStructures.json"
        p.write_text(json.dumps({"structures": entries}))
        (Path(d) / "x.json").write_text(json.dumps({"id": "x", "steps": []}))
        return d, p

    def test_real_table_is_consistent(self):
        root = Path(__file__).resolve().parent.parent
        self.assertEqual(cb.check_cofactor_structures(root / "src" / "data", root / "src" / "data" / "shared" / "cofactorStructures.json"), [])

    def test_missing_label_and_wrong_atoms_and_bad_smiles(self):
        d, p = self.table(ATP={"smiles": "OP(=O)(O)O", "atoms": {"C": 10}}, ADP={"smiles": "C((", "atoms": {"C": 1}})
        errors = cb.check_cofactor_structures(d, p)
        self.assertTrue(any("no structure for badge label 'NADH'" in e for e in errors))
        self.assertTrue(any("ATP: atoms" in e for e in errors))
        self.assertTrue(any("ADP: SMILES does not parse" in e for e in errors))



if __name__ == "__main__":
    unittest.main()
