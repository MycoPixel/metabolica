"""Tests for scripts/check-canonical-traces.py: python3 -m unittest scripts/test_check_canonical_traces.py -v

A checker that never fails proves nothing, so these feed it a tiny pathway and a tiny table and check that each
kind of mistake is reported, and that the real data passes.
"""
import copy
import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("cct", Path(__file__).with_name("check-canonical-traces.py"))
cct = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cct)

# Pyruvate: CC(=O)C(=O)O, labelled from glucose as in glycolysis.
PYR = {"name": "Pyruvate", "smiles": "CC(=O)C(=O)O", "carbonLabels": ["1/6", "2/5", "3/4"]}
PATHWAY = {"id": "x", "name": "X", "steps": [{"id": 2, "name": "Last step", "products": [PYR], "substrates": []}]}
FACT = {
    "id": "methyl", "pathway": "x", "step": 2, "side": "products", "molecule": "Pyruvate", "atom": "[CH3]", "expect": "1/6",
    "basis": "textbook", "source": "test", "claim": "c", "claim_es": "c",
}


def run(fact, pathway=PATHWAY):
    with tempfile.TemporaryDirectory() as d:
        (Path(d) / "x.json").write_text(json.dumps(pathway))
        table = Path(d) / "table.json"
        table.write_text(json.dumps({"facts": [fact]}))
        return cct.check(d, table)[0]


def with_fact(**kw):
    return {**copy.deepcopy(FACT), **kw}


class CanonicalTraceTests(unittest.TestCase):
    def test_correct_fact_passes(self):
        self.assertEqual(run(FACT), [])

    def test_order_inside_a_shared_label_does_not_matter(self):
        self.assertEqual(run(with_fact(expect="6/1")), [])

    def test_wrong_label_is_reported(self):
        errors = run(with_fact(expect="3/4"))
        self.assertEqual(len(errors), 1)
        self.assertIn("labelled '1/6', expected '3/4'", errors[0])

    def test_label_moved_to_the_wrong_carbon_is_reported(self):
        swapped = copy.deepcopy(PATHWAY)
        swapped["steps"][0]["products"][0]["carbonLabels"] = ["3/4", "2/5", "1/6"]
        self.assertEqual(len(run(FACT, swapped)), 1)

    def test_ambiguous_pattern_is_reported(self):
        errors = run(with_fact(atom="[CX3]"))  # two sp2 carbons in pyruvate
        self.assertIn("matches 2 atoms", errors[0])

    def test_pattern_matching_nothing_is_reported(self):
        self.assertIn("matches 0 atoms", run(with_fact(atom="[CH2]"))[0])

    def test_unknown_molecule_step_and_pathway_are_reported(self):
        self.assertIn("exactly one molecule", run(with_fact(molecule="Lactate"))[0])
        self.assertIn("no such step", run(with_fact(step=99))[0])
        self.assertIn("no such pathway", run(with_fact(pathway="nope"))[0])

    def test_absent_labels_are_reported_when_present(self):
        fact = {k: v for k, v in FACT.items() if k not in ("atom", "expect")}
        self.assertEqual(run({**fact, "absent": ["CO₂"]}), [])
        self.assertIn("should not be there", run({**fact, "absent": ["3"]})[0])  # "3/4" contains the token 3
        self.assertEqual(len(run({**fact, "absent": ["3"]})), 1)

    def test_fact_without_basis_or_translation_is_reported(self):
        self.assertTrue(run(with_fact(basis="hunch")))
        self.assertTrue(run(with_fact(claim_es="")))

    def test_molecule_without_labels_is_reported(self):
        bare = copy.deepcopy(PATHWAY)
        del bare["steps"][0]["products"][0]["carbonLabels"]
        self.assertIn("no carbonLabels", run(FACT, bare)[0])

    def test_real_data_passes_and_the_committed_doc_is_current(self):
        errors, n = cct.check()
        self.assertEqual(errors, [])
        self.assertGreater(n, 80)
        doc = Path(__file__).resolve().parents[1] / "docs" / "canonical-carbon-traces.md"
        self.assertEqual(doc.read_text(encoding="utf-8"), cct.render_doc())


if __name__ == "__main__":
    unittest.main()
