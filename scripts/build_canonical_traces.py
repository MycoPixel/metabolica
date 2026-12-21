"""One-off generator for src/data/shared/canonicalTraces.json (kept so the table can be edited as code).

Each fact says: in pathway P, step S, on the substrate/product side, the carbon of molecule M that matches the
SMARTS pattern must carry label L (or: the molecule must carry none of a list of labels). Facts are written from
what textbooks state about carbon fates (basis "textbook") or from the reaction mechanism (basis "mechanism",
weaker, review first), NOT by reading the app's labels back.
"""
import json
from pathlib import Path

L8 = "Lehninger Principles of Biochemistry 8e"
FACTS = []


def f(id, pathway, step, side, molecule, atom, expect, basis, source, en, es, absent=None):
    e = dict(id=id, pathway=pathway, step=step, side=side, molecule=molecule, basis=basis, source=source, claim=en, claim_es=es)
    if absent is not None:
        e["absent"] = absent
    else:
        e["atom"] = atom
        e["expect"] = expect
    FACTS.append(e)


T, M = "textbook", "mechanism"
CARBOXYL = "[CX3;$(C(=O)[OH])]"
BETA_COOH = "[CX3;$(C(=O)([OH])[CH2])]"   # carboxyl on a CH2 (the beta carboxyl of oxaloacetate / malonyl)
ALDEHYDE = "[CX3H1]=O"
CH2OP = "[CH2;$(C[OX2][P])]"
CH2OH = "[CH2;$(C[OX2H])]"
KETONE = "[CX3;$(C(=O)([#6])[#6])]"
THIOESTER = "[CX3;$(C(=O)[SX2])]"
ANOMERIC = "[CX4;R]([OX2H])[OX2;R]"

# ---- Glycolysis: carbons are numbered as in the original glucose
f("gly-glucose-c1", "glycolysis", 2, "substrates", "Glucose", ANOMERIC, "1", T, L8 + " ch. 14", "The anomeric (hemiacetal) carbon of glucose is C1.", "El carbono anomérico (hemiacetal) de la glucosa es el C1.")
f("gly-glucose-c6", "glycolysis", 2, "substrates", "Glucose", "[CH2;!R][OX2H]", "6", T, L8 + " ch. 14", "The CH₂OH carbon of glucose is C6 (the one hexokinase phosphorylates).", "El carbono CH₂OH de la glucosa es el C6 (el que fosforila la hexoquinasa).")
f("gly-aldolase-dhap-c1", "glycolysis", 5, "products", "Dihydroxyacetone phosphate", CH2OP, "1", T, L8 + " ch. 14", "Aldolase cleaves between C3 and C4: DHAP is C1–C3 of fructose 1,6-bisphosphate, with the phosphorylated CH₂ being C1.", "La aldolasa corta entre C3 y C4: la DHAP son los C1–C3 de la fructosa 1,6-bisfosfato, y el CH₂ fosforilado es el C1.")
f("gly-aldolase-dhap-c2", "glycolysis", 5, "products", "Dihydroxyacetone phosphate", "[CX3]=O", "2", T, L8 + " ch. 14", "The ketone carbon of DHAP is glucose C2.", "El carbono cetónico de la DHAP es el C2 de la glucosa.")
f("gly-aldolase-dhap-c3", "glycolysis", 5, "products", "Dihydroxyacetone phosphate", CH2OH, "3", T, L8 + " ch. 14", "The CH₂OH carbon of DHAP is glucose C3.", "El carbono CH₂OH de la DHAP es el C3 de la glucosa.")
f("gly-aldolase-g3p-cho", "glycolysis", 5, "products", "Glyceraldehyde-3-phosphate", ALDEHYDE, "4", T, L8 + " ch. 14", "The aldehyde carbon of the G3P released by aldolase is glucose C4.", "El carbono aldehído del G3P liberado por la aldolasa es el C4 de la glucosa.")
f("gly-aldolase-g3p-c6", "glycolysis", 5, "products", "Glyceraldehyde-3-phosphate", CH2OP, "6", T, L8 + " ch. 14", "The phosphorylated CH₂ of that G3P is glucose C6.", "El CH₂ fosforilado de ese G3P es el C6 de la glucosa.")
f("gly-tpi-g3p-cho", "glycolysis", 6, "products", "Glyceraldehyde-3-phosphate", ALDEHYDE, "3", T, L8 + " ch. 14", "Triose phosphate isomerase turns the CH₂OH of DHAP (C3) into the aldehyde of G3P, so the aldehyde carbon is now glucose C3.", "La triosa fosfato isomerasa convierte el CH₂OH de la DHAP (C3) en el aldehído del G3P, así que el carbono aldehído pasa a ser el C3 de la glucosa.")
f("gly-tpi-g3p-c1", "glycolysis", 6, "products", "Glyceraldehyde-3-phosphate", CH2OP, "1", T, L8 + " ch. 14", "The phosphorylated CH₂ of the G3P made from DHAP is glucose C1.", "El CH₂ fosforilado del G3P formado a partir de DHAP es el C1 de la glucosa.")
f("gly-gapdh-acylphosphate", "glycolysis", 7, "products", "1,3-Bisphosphoglycerate", "[CX3;$(C(=O)O[P])]", "3/4", T, L8 + " ch. 14", "GAPDH oxidises the aldehyde carbon (glucose C3 or C4) to the acyl phosphate of 1,3-BPG.", "La GAPDH oxida el carbono aldehído (C3 o C4 de la glucosa) al acilfosfato del 1,3-BPG.")
f("gly-pyruvate-methyl", "glycolysis", 11, "products", "Pyruvate", "[CH3]", "1/6", T, L8 + " ch. 14", "The methyl carbon of pyruvate comes from glucose C1 and C6.", "El carbono metilo del piruvato procede de los C1 y C6 de la glucosa.")
f("gly-pyruvate-carbonyl", "glycolysis", 11, "products", "Pyruvate", "[CX3;$(C(=O)([CH3])C)]", "2/5", T, L8 + " ch. 14", "The carbonyl carbon of pyruvate comes from glucose C2 and C5.", "El carbono carbonilo del piruvato procede de los C2 y C5 de la glucosa.")
f("gly-pyruvate-carboxyl", "glycolysis", 11, "products", "Pyruvate", CARBOXYL, "3/4", T, L8 + " ch. 14", "The carboxyl carbon of pyruvate comes from glucose C3 and C4.", "El carbono carboxilo del piruvato procede de los C3 y C4 de la glucosa.")

# ---- Pyruvate dehydrogenase
f("pdh-co2", "pdh", 2, "products", "CO₂", "[C]", "1", T, L8 + " ch. 16", "The CO₂ released by the pyruvate dehydrogenase complex is the carboxyl carbon of pyruvate (C1).", "El CO₂ liberado por el complejo de la piruvato deshidrogenasa es el carbono carboxilo del piruvato (C1).")
f("pdh-acetyl-methyl", "pdh", 4, "products", "Acetyl-CoA", "[CH3]", "3", T, L8 + " ch. 16", "The methyl of acetyl-CoA is the methyl of pyruvate (C3).", "El metilo del acetil-CoA es el metilo del piruvato (C3).")
f("pdh-acetyl-carbonyl", "pdh", 4, "products", "Acetyl-CoA", "[CX3]=O", "2", T, L8 + " ch. 16", "The thioester carbonyl of acetyl-CoA is the carbonyl of pyruvate (C2).", "El carbonilo tioéster del acetil-CoA es el carbonilo del piruvato (C2).")
f("pdh-acetyl-no-c1", "pdh", 4, "products", "Acetyl-CoA", None, None, T, L8 + " ch. 16", "Pyruvate C1 is lost as CO₂ and is not in acetyl-CoA.", "El C1 del piruvato se pierde como CO₂ y no está en el acetil-CoA.", absent=["1"])

# ---- TCA cycle: 1-4 are the carbons of oxaloacetate, a1/a2 the acetyl carbonyl and methyl
f("tca-cs-central", "tca", 2, "products", "Citrate", "[CX4;$(C([OH])(C(=O)[OH])([CH2])[CH2])]", "2", T, L8 + " ch. 16", "Citrate synthase joins the acetyl methyl to the ketone carbon of oxaloacetate (C2), which becomes the central carbon of citrate.", "La citrato sintasa une el metilo del acetilo al carbono cetónico del oxalacetato (C2), que pasa a ser el carbono central del citrato.")
f("tca-cs-central-carboxyl", "tca", 2, "products", "Citrate", "[CX3;$(C(=O)([OH])[CX4][OH])]", "1", T, L8 + " ch. 16", "The carboxyl on citrate's central carbon is oxaloacetate C1 (the one next to the ketone).", "El carboxilo del carbono central del citrato es el C1 del oxalacetato (el contiguo a la cetona).")
f("tca-aconitase-oh", "tca", 3, "products", "Isocitrate", "[CX4;H1;$(C[OH])]", "3", T, L8 + " ch. 16", "Aconitase moves the hydroxyl onto the arm that came from oxaloacetate (C3), never onto the acetyl arm.", "La aconitasa pasa el hidroxilo al brazo que procede del oxalacetato (C3), nunca al brazo del acetilo.")
f("tca-ido-co2", "tca", 4, "products", "CO₂", "[C]", "1", M, "mechanism: beta-keto acid decarboxylation of oxalosuccinate", "Isocitrate dehydrogenase decarboxylates the carboxyl on the carbon next to the new ketone: oxaloacetate C1.", "La isocitrato deshidrogenasa descarboxila el carboxilo del carbono contiguo a la nueva cetona: el C1 del oxalacetato.")
f("tca-ido-no-acetyl", "tca", 4, "products", "CO₂", None, None, T, L8 + " ch. 16", "In the first turn the CO₂ of this step does not come from the acetyl group.", "En la primera vuelta el CO₂ de este paso no procede del grupo acetilo.", absent=["a1", "a2"])
f("tca-kgdh-co2", "tca", 5, "products", "CO₂", "[C]", "4", M, "mechanism: oxidative decarboxylation of an alpha-keto acid", "α-Ketoglutarate dehydrogenase removes the α-keto acid carboxyl, which is oxaloacetate C4.", "La α-cetoglutarato deshidrogenasa quita el carboxilo del α-cetoácido, que es el C4 del oxalacetato.")
f("tca-kgdh-no-acetyl", "tca", 5, "products", "CO₂", None, None, T, L8 + " ch. 16", "In the first turn the CO₂ of this step does not come from the acetyl group.", "En la primera vuelta el CO₂ de este paso no procede del grupo acetilo.", absent=["a1", "a2"])
f("tca-succinylcoa-thioester", "tca", 6, "substrates", "Succinyl-CoA", THIOESTER, "3", M, "mechanism: follows from the two decarboxylations above", "The thioester carbon of succinyl-CoA is oxaloacetate C3.", "El carbono tioéster del succinil-CoA es el C3 del oxalacetato.")
f("tca-oaa-carboxyl-beta", "tca", 9, "products", "Oxaloacetate", BETA_COOH, "3/a1", T, L8 + " ch. 16", "After one turn the carbonyl carbon of acetyl-CoA is a carboxyl of oxaloacetate (shared with the old C3 by succinate's symmetry).", "Tras una vuelta, el carbono carbonilo del acetil-CoA es un carboxilo del oxalacetato (compartido con el antiguo C3 por la simetría del succinato).")
f("tca-oaa-carboxyl-alpha", "tca", 9, "products", "Oxaloacetate", "[CX3;$(C(=O)([OH])[CX3]=O)]", "3/a1", T, L8 + " ch. 16", "Both carboxyls of the regenerated oxaloacetate carry the same pair (3/a1).", "Los dos carboxilos del oxalacetato regenerado llevan la misma pareja (3/a1).")
f("tca-oaa-ketone", "tca", 9, "products", "Oxaloacetate", KETONE, "2/a2", T, L8 + " ch. 16", "The acetyl methyl ends up in the middle carbons of oxaloacetate (shared with old C2).", "El metilo del acetilo termina en los carbonos centrales del oxalacetato (compartido con el antiguo C2).")
f("tca-oaa-ch2", "tca", 9, "products", "Oxaloacetate", "[CH2]", "2/a2", T, L8 + " ch. 16", "The CH₂ of the regenerated oxaloacetate carries the same pair (2/a2).", "El CH₂ del oxalacetato regenerado lleva la misma pareja (2/a2).")

# ---- Pentose phosphate pathway
f("ppp-g6p-c1", "ppp", 2, "substrates", "Glucose-6-phosphate", ANOMERIC, "1", T, L8 + " ch. 14", "The anomeric carbon of glucose 6-phosphate is C1.", "El carbono anomérico de la glucosa 6-fosfato es el C1.")
f("ppp-lactone-c1", "ppp", 2, "products", "6-Phosphogluconolactone", "[CX3;R]=O", "1", T, L8 + " ch. 14", "G6PD oxidises C1 to the lactone carbonyl.", "La G6PD oxida el C1 hasta el carbonilo de la lactona.")
f("ppp-6pg-carboxyl", "ppp", 3, "products", "6-Phosphogluconate", CARBOXYL, "1", T, L8 + " ch. 14", "Hydrolysis of the lactone gives a carboxyl that is still C1.", "La hidrólisis de la lactona da un carboxilo que sigue siendo el C1.")
f("ppp-6pgdh-co2", "ppp", 4, "products", "CO₂", "[C]", "1", T, L8 + " ch. 14", "6-Phosphogluconate dehydrogenase releases C1 of glucose as CO₂.", "La 6-fosfogluconato deshidrogenasa libera el C1 de la glucosa como CO₂.")
f("ppp-ru5p-ketone", "ppp", 4, "products", "Ribulose-5-phosphate", "[CX3]=O", "3", T, L8 + " ch. 14", "The ketone of ribulose 5-phosphate is glucose C3: the pentose is glucose C2–C6, so its C2 is glucose C3.", "La cetona de la ribulosa 5-fosfato es el C3 de la glucosa: la pentosa son los C2–C6 de la glucosa, así que su C2 es el C3 de la glucosa.")
f("ppp-ru5p-ch2oh", "ppp", 4, "products", "Ribulose-5-phosphate", CH2OH, "2", T, L8 + " ch. 14", "The CH₂OH end of ribulose 5-phosphate (its C1) is glucose C2.", "El extremo CH₂OH de la ribulosa 5-fosfato (su C1) es el C2 de la glucosa.")
f("ppp-r5p-aldehyde", "ppp", 5, "products", "Ribose-5-phosphate", ALDEHYDE, "2", T, L8 + " ch. 14", "The aldehyde carbon of ribose 5-phosphate is glucose C2.", "El carbono aldehído de la ribosa 5-fosfato es el C2 de la glucosa.")
f("ppp-r5p-c6", "ppp", 5, "products", "Ribose-5-phosphate", CH2OP, "6", T, L8 + " ch. 14", "The phosphorylated CH₂ of ribose 5-phosphate is glucose C6.", "El CH₂ fosforilado de la ribosa 5-fosfato es el C6 de la glucosa.")

# ---- Gluconeogenesis (numbers are the carbons of the glucose being built)
f("gng-pc-carboxyl", "gluconeogenesis", 2, "products", "Oxaloacetate", BETA_COOH, "CO₂", T, L8 + " ch. 14", "Pyruvate carboxylase adds bicarbonate carbon as the carboxyl on the CH₂ of oxaloacetate.", "La piruvato carboxilasa añade el carbono del bicarbonato como el carboxilo sobre el CH₂ del oxalacetato.")
f("gng-pc-ch2", "gluconeogenesis", 2, "products", "Oxaloacetate", "[CH2]", "1/6", T, L8 + " ch. 14", "The CH₂ of oxaloacetate is the methyl carbon of pyruvate (future glucose C1/C6).", "El CH₂ del oxalacetato es el metilo del piruvato (futuro C1/C6 de la glucosa).")
f("gng-pepck-co2", "gluconeogenesis", 6, "products", "CO₂", "[C]", "CO₂", T, L8 + " ch. 14", "PEP carboxykinase releases the same carbon that pyruvate carboxylase added.", "La PEP carboxiquinasa libera el mismo carbono que añadió la piruvato carboxilasa.")
f("gng-pep-ch2", "gluconeogenesis", 6, "products", "Phosphoenolpyruvate", "[CH2]=C", "1/6", T, L8 + " ch. 14", "The =CH₂ of PEP is the methyl carbon of pyruvate (C1/C6).", "El =CH₂ del PEP es el metilo del piruvato (C1/C6).")
f("gng-pep-carboxyl", "gluconeogenesis", 6, "products", "Phosphoenolpyruvate", CARBOXYL, "3/4", T, L8 + " ch. 14", "The carboxyl of PEP is the carboxyl of pyruvate (C3/C4).", "El carboxilo del PEP es el carboxilo del piruvato (C3/C4).")
f("gng-aldolase-dhap-c1", "gluconeogenesis", 12, "substrates", "Dihydroxyacetone phosphate", CH2OP, "1", T, L8 + " ch. 14", "Aldolase in reverse: the phosphorylated CH₂ of DHAP becomes C1 of fructose 1,6-bisphosphate.", "La aldolasa en sentido inverso: el CH₂ fosforilado de la DHAP pasa a ser el C1 de la fructosa 1,6-bisfosfato.")
f("gng-aldolase-g3p-cho", "gluconeogenesis", 12, "substrates", "Glyceraldehyde-3-phosphate", ALDEHYDE, "4", T, L8 + " ch. 14", "The aldehyde carbon of the second triose becomes C4.", "El carbono aldehído de la segunda triosa pasa a ser el C4.")
f("gng-glucose-c1", "gluconeogenesis", 15, "products", "Glucose", ANOMERIC, "1", T, L8 + " ch. 14", "Same numbering as glycolysis: the anomeric carbon of the glucose made is C1.", "La misma numeración que en la glucólisis: el carbono anomérico de la glucosa formada es el C1.")
f("gng-glucose-c6", "gluconeogenesis", 15, "products", "Glucose", "[CH2;!R][OX2H]", "6", T, L8 + " ch. 14", "The CH₂OH of the glucose made is C6.", "El CH₂OH de la glucosa formada es el C6.")
f("gng-no-bicarbonate-carbon", "gluconeogenesis", 15, "products", "Glucose", None, None, T, L8 + " ch. 14", "The bicarbonate carbon never reaches glucose.", "El carbono del bicarbonato nunca llega a la glucosa.", absent=["CO₂"])

# ---- Cori cycle: the liver half repeats the gluconeogenesis scheme
f("cori-lactate-methyl", "cori", 2, "products", "Lactate", "[CH3]", "1/6", T, L8 + " ch. 14", "Lactate's methyl is the methyl carbon of pyruvate (C1/C6).", "El metilo del lactato es el metilo del piruvato (C1/C6).")
f("cori-lactate-carboxyl", "cori", 2, "products", "Lactate", CARBOXYL, "3/4", T, L8 + " ch. 14", "Lactate's carboxyl is the carboxyl of pyruvate (C3/C4).", "El carboxilo del lactato es el carboxilo del piruvato (C3/C4).")
f("cori-pc-carboxyl", "cori", 4, "products", "Oxaloacetate", BETA_COOH, "CO₂", T, L8 + " ch. 14", "Pyruvate carboxylase adds the bicarbonate carbon as the carboxyl on the CH₂ of oxaloacetate.", "La piruvato carboxilasa añade el carbono del bicarbonato como el carboxilo sobre el CH₂ del oxalacetato.")
f("cori-pepck-co2", "cori", 5, "products", "CO₂", "[C]", "CO₂", T, L8 + " ch. 14", "PEP carboxykinase releases the carbon that pyruvate carboxylase added.", "La PEP carboxiquinasa libera el carbono que añadió la piruvato carboxilasa.")
f("cori-glucose-c1", "cori", 9, "products", "Glucose", ANOMERIC, "1", T, L8 + " ch. 14", "The anomeric carbon of the glucose made in the liver is C1.", "El carbono anomérico de la glucosa formada en el hígado es el C1.")
f("cori-no-bicarbonate-carbon", "cori", 9, "products", "Glucose", None, None, T, L8 + " ch. 14", "The bicarbonate carbon never reaches glucose.", "El carbono del bicarbonato nunca llega a la glucosa.", absent=["CO₂"])

# ---- Beta oxidation (palmitate carbons counted from the carboxyl)
f("box-palmitate-c1", "beta-oxidation", 2, "substrates", "Palmitate", CARBOXYL, "1", T, L8 + " ch. 17", "C1 of palmitate is the carboxyl carbon.", "El C1 del palmitato es el carbono carboxilo.")
f("box-palmitate-c16", "beta-oxidation", 2, "substrates", "Palmitate", "[CH3]", "16", T, L8 + " ch. 17", "C16 of palmitate is the methyl end.", "El C16 del palmitato es el extremo metilo.")
f("box-enoyl-c2", "beta-oxidation", 6, "products", "trans-Δ²-Enoyl-CoA", "[CH;$(C(=C)C(=O)[SX2])]", "2", T, L8 + " ch. 17", "Acyl-CoA dehydrogenase makes the double bond between C2 and C3; the carbon next to the thioester is C2.", "La acil-CoA deshidrogenasa forma el doble enlace entre C2 y C3; el carbono contiguo al tioéster es el C2.")
f("box-enoyl-c3", "beta-oxidation", 6, "products", "trans-Δ²-Enoyl-CoA", "[CH;$(C(=C)[CH2])]", "3", T, L8 + " ch. 17", "The other carbon of the double bond is C3 (the β carbon).", "El otro carbono del doble enlace es el C3 (el carbono β).")
f("box-hydroxyl-c3", "beta-oxidation", 7, "products", "3-Hydroxyacyl-CoA", "[CX4;H1;$(C[OH])]", "3", T, L8 + " ch. 17", "Hydration puts the hydroxyl on C3 (the β carbon).", "La hidratación coloca el hidroxilo en el C3 (el carbono β).")
f("box-keto-c3", "beta-oxidation", 8, "products", "3-Ketoacyl-CoA", KETONE, "3", T, L8 + " ch. 17", "Oxidation turns C3 into the ketone.", "La oxidación convierte el C3 en la cetona.")
f("box-acetyl-carbonyl", "beta-oxidation", 9, "products", "Acetyl-CoA", "[CX3]=O", "1", T, L8 + " ch. 17", "Thiolase cuts between C2 and C3: the acetyl-CoA released carries C1 as its carbonyl…", "La tiolasa corta entre C2 y C3: el acetil-CoA liberado lleva el C1 como carbonilo…")
f("box-acetyl-methyl", "beta-oxidation", 9, "products", "Acetyl-CoA", "[CH3]", "2", T, L8 + " ch. 17", "…and C2 as its methyl.", "…y el C2 como metilo.")
f("box-shortened-thioester", "beta-oxidation", 9, "products", "Myristoyl-CoA", THIOESTER, "3", T, L8 + " ch. 17", "The shortened acyl-CoA starts again with old C3 as its thioester carbon.", "El acil-CoA acortado empieza de nuevo con el antiguo C3 como carbono tioéster.")

# ---- Fatty acid synthesis
f("fas-acc-carboxyl", "fatty-acid-synthesis", 4, "products", "Malonyl-CoA", BETA_COOH, "CO₂", T, L8 + " ch. 21", "Acetyl-CoA carboxylase adds bicarbonate carbon as the new carboxyl of malonyl-CoA.", "La acetil-CoA carboxilasa añade el carbono del bicarbonato como el nuevo carboxilo del malonil-CoA.")
f("fas-condensation-co2", "fatty-acid-synthesis", 7, "products", "CO₂", "[C]", "CO₂", T, L8 + " ch. 21", "The condensation releases the same carbon that carboxylation added.", "La condensación libera el mismo carbono que añadió la carboxilación.")
f("fas-no-bicarbonate-carbon", "fatty-acid-synthesis", 7, "products", "Acetoacetyl-ACP", None, None, T, L8 + " ch. 21", "The bicarbonate carbon is not in the growing chain.", "El carbono del bicarbonato no está en la cadena en crecimiento.", absent=["CO₂"])
f("fas-primer-ketone", "fatty-acid-synthesis", 7, "products", "Acetoacetyl-ACP", "[CX3;$(C(=O)([CH3])[CH2])]", "s1", T, L8 + " ch. 21", "The carbonyl carbon of the primer acetyl becomes the C3 ketone of acetoacetyl-ACP.", "El carbono carbonilo del acetilo iniciador pasa a ser la cetona C3 del acetoacetil-ACP.")
f("fas-butyryl-methyl", "fatty-acid-synthesis", 10, "products", "Butyryl-ACP", "[CH3]", "s2", T, L8 + " ch. 21", "The methyl of the primer acetyl stays the methyl end of the chain (it ends as C16 of palmitate).", "El metilo del acetilo iniciador sigue siendo el extremo metilo de la cadena (termina como C16 del palmitato).")
f("fas-butyryl-thioester", "fatty-acid-synthesis", 10, "products", "Butyryl-ACP", THIOESTER, "m1", T, L8 + " ch. 21", "The carbonyl of the first malonyl unit is the thioester carbon of butyryl-ACP.", "El carbonilo de la primera unidad de malonilo es el carbono tioéster del butiril-ACP.")
f("fas-palmitate-c1", "fatty-acid-synthesis", 12, "products", "Palmitate", CARBOXYL, "1", T, L8 + " ch. 21", "C1 of palmitate is the carboxyl carbon.", "El C1 del palmitato es el carbono carboxilo.")
f("fas-palmitate-c16", "fatty-acid-synthesis", 12, "products", "Palmitate", "[CH3]", "16", T, L8 + " ch. 21", "C16 of palmitate is the methyl end.", "El C16 del palmitato es el extremo metilo.")

# ---- Ketogenesis: a/b are the two acetyl units of acetoacetyl-CoA, c the one HMG-CoA synthase adds
f("kg-hmg-central", "ketogenesis", 3, "products", "HMG-CoA", "[CX4;$(C([OH])([CH3])([CH2])[CH2])]", "a1", T, L8 + " ch. 17", "HMG-CoA synthase adds the third acetyl to the ketone carbon of acetoacetyl-CoA, which becomes C3 of HMG-CoA.", "La HMG-CoA sintasa añade el tercer acetilo al carbono cetónico del acetoacetil-CoA, que pasa a ser el C3 del HMG-CoA.")
f("kg-lyase-acetyl", "ketogenesis", 4, "products", "Acetyl-CoA", "[CX3]=O", "b1", M, "mechanism: HMG-CoA lyase cleaves C2–C3", "HMG-CoA lyase cuts the C2–C3 bond: the acetyl-CoA released is the CoA-bearing arm (b), not the unit just added.", "La HMG-CoA liasa corta el enlace C2–C3: el acetil-CoA liberado es el brazo unido a la CoA (b), no la unidad recién añadida.")
f("kg-lyase-acac-carboxyl", "ketogenesis", 4, "products", "Acetoacetate", CARBOXYL, "c1", M, "mechanism: HMG-CoA lyase cleaves C2–C3", "The carboxyl of acetoacetate is the one from the unit HMG-CoA synthase added (c).", "El carboxilo del acetoacetato es el de la unidad que añadió la HMG-CoA sintasa (c).")
f("kg-lyase-acac-ketone", "ketogenesis", 4, "products", "Acetoacetate", "[CX3;$(C(=O)([CH3])[CH2])]", "a1", M, "mechanism: HMG-CoA lyase cleaves C2–C3", "The ketone of acetoacetate is C3 of HMG-CoA, which was the ketone carbon of acetoacetyl-CoA (a1).", "La cetona del acetoacetato es el C3 del HMG-CoA, que era el carbono cetónico del acetoacetil-CoA (a1).")

# ---- Urea cycle
f("urea-cps-carbon", "urea", 2, "products", "Carbamoyl phosphate", "[CX3]", "U", T, L8 + " ch. 18", "The carbon of carbamoyl phosphate comes from bicarbonate.", "El carbono del carbamoil fosfato procede del bicarbonato.")
f("urea-citrulline-ureido", "urea", 3, "products", "Citrulline", "[CX3;$(C(=O)([NX3])[NX3])]", "U", T, L8 + " ch. 18", "The ureido carbon of citrulline is the bicarbonate carbon.", "El carbono ureido de la citrulina es el carbono del bicarbonato.")
f("urea-argsucc-guanidino", "urea", 5, "products", "Argininosuccinate", "[CX3;$(C(=N)([NX3])[NX3])]", "U", T, L8 + " ch. 18", "The guanidino carbon of argininosuccinate is still the bicarbonate carbon.", "El carbono guanidino del argininosuccinato sigue siendo el carbono del bicarbonato.")
f("urea-fumarate-only-aspartate", "urea", 6, "products", "Fumarate", None, None, T, L8 + " ch. 18", "Fumarate carries only aspartate carbons: the cycle takes nitrogen from aspartate, not carbon.", "El fumarato lleva solo carbonos del aspartato: el ciclo toma el nitrógeno del aspartato, no el carbono.", absent=["U", "o1", "o2", "o3", "o4", "o5"])
f("urea-urea-carbon", "urea", 7, "products", "Urea", "[CX3]", "U", T, L8 + " ch. 18", "The carbon of urea is the bicarbonate carbon.", "El carbono de la urea es el carbono del bicarbonato.")
f("urea-no-aspartate-carbon", "urea", 7, "products", "Urea", None, None, T, L8 + " ch. 18", "No aspartate carbon ends up in urea.", "Ningún carbono del aspartato termina en la urea.", absent=["D1", "D2", "D3", "D4"])
f("urea-ornithine-c1", "urea", 7, "products", "Ornithine", CARBOXYL, "o1", T, L8 + " ch. 18", "Ornithine is regenerated unchanged: its carboxyl is still o1.", "La ornitina se regenera sin cambios: su carboxilo sigue siendo o1.")
f("urea-ornithine-c5", "urea", 7, "products", "Ornithine", "[CH2;$(C[NH2])]", "o5", T, L8 + " ch. 18", "The δ carbon bearing the amino group is still o5.", "El carbono δ que lleva el grupo amino sigue siendo o5.")

# ---- Amino acid catabolism: transamination moves nitrogen, never carbon
f("aa-pyruvate-methyl", "amino-acid-catabolism", 2, "products", "Pyruvate", "[CH3]", "A3", T, L8 + " ch. 18", "Alanine's methyl becomes pyruvate's methyl.", "El metilo de la alanina pasa a ser el metilo del piruvato.")
f("aa-pyruvate-carbonyl", "amino-acid-catabolism", 2, "products", "Pyruvate", "[CX3;$(C(=O)([CH3])C)]", "A2", T, L8 + " ch. 18", "Alanine's α-carbon becomes the ketone carbon of pyruvate.", "El carbono α de la alanina pasa a ser el carbono cetónico del piruvato.")
f("aa-pyruvate-carboxyl", "amino-acid-catabolism", 2, "products", "Pyruvate", CARBOXYL, "A1", T, L8 + " ch. 18", "Alanine's carboxyl stays the carboxyl of pyruvate.", "El carboxilo de la alanina sigue siendo el carboxilo del piruvato.")
f("aa-glutamate-alpha", "amino-acid-catabolism", 2, "products", "Glutamate", "[CX4;$(C([NX3])C(=O)[OH])]", "K2", T, L8 + " ch. 18", "The ketone carbon of α-ketoglutarate becomes glutamate's α-carbon.", "El carbono cetónico del α-cetoglutarato pasa a ser el carbono α del glutamato.")
f("aa-glutamate-alpha-carboxyl", "amino-acid-catabolism", 2, "products", "Glutamate", "[CX3;$(C(=O)([OH])[CX4][NX3])]", "K1", T, L8 + " ch. 18", "The carboxyl next to the ketone becomes glutamate's α-carboxyl.", "El carboxilo contiguo a la cetona pasa a ser el α-carboxilo del glutamato.")
f("aa-glutamate-gamma", "amino-acid-catabolism", 2, "products", "Glutamate", BETA_COOH, "K5", T, L8 + " ch. 18", "The distal carboxyl of α-ketoglutarate becomes glutamate's γ-carboxyl.", "El carboxilo distal del α-cetoglutarato pasa a ser el γ-carboxilo del glutamato.")
f("aa-oaa-beta-carboxyl", "amino-acid-catabolism", 3, "products", "Oxaloacetate", BETA_COOH, "D4", T, L8 + " ch. 18", "Aspartate's β-carboxyl is the carboxyl on the CH₂ of oxaloacetate.", "El β-carboxilo del aspartato es el carboxilo sobre el CH₂ del oxalacetato.")
f("aa-oaa-ketone", "amino-acid-catabolism", 3, "products", "Oxaloacetate", KETONE, "D2", T, L8 + " ch. 18", "Aspartate's α-carbon becomes the ketone carbon of oxaloacetate.", "El carbono α del aspartato pasa a ser el carbono cetónico del oxalacetato.")
f("aa-glutamine-amide", "amino-acid-catabolism", 5, "products", "Glutamine", "[CX3;$(C(=O)[NH2])]", "K5", T, L8 + " ch. 18", "Glutamine synthetase amidates the γ-carboxyl: the amide carbon is still K5.", "La glutamina sintetasa amida el γ-carboxilo: el carbono de la amida sigue siendo K5.")

# ---- Lipolysis: G1-G3 glycerol carbons; a, b, c the carbonyl carbons of the fatty acids esterified at G1, G2, G3
FA_ALL = ["a", "b", "c"]
GLYC = ["G1", "G2", "G3"]
f("lip-tg-central", "lipolysis", 2, "substrates", "Triacylglycerol", "[CX4;H1]", "G2", T, L8 + " ch. 17", "The central carbon of the triacylglycerol is glycerol C2.", "El carbono central del triacilglicerol es el C2 del glicerol.")
f("lip-tg-central-ester", "lipolysis", 2, "substrates", "Triacylglycerol", "[CX3;$(C(=O)O[CX4;H1])]", "b", M, "mechanism: labelling convention of this pathway", "The fatty acid esterified at the central carbon is the one labelled b.", "El ácido graso esterificado en el carbono central es el marcado como b.")
f("lip-atgl-dag-g2-free", "lipolysis", 2, "products", "Diacylglycerol", "[CX4;H1;$(C[OH])]", "G2", M, "mechanism: ATGL regioselectivity as drawn (review)", "As drawn, ATGL removes the ester at the central carbon, which is left as a free CH–OH (G2).", "Tal como se dibuja, la ATGL retira el éster del carbono central, que queda como CH–OH libre (G2).")
f("lip-atgl-fa", "lipolysis", 2, "products", "Palmitate", CARBOXYL, "b", M, "mechanism: ATGL regioselectivity as drawn (review)", "The fatty acid released by ATGL carries its own carbonyl carbon (b).", "El ácido graso liberado por la ATGL se lleva su propio carbono carbonilo (b).")
f("lip-atgl-fa-clean", "lipolysis", 2, "products", "Palmitate", None, None, T, L8 + " ch. 17", "Hydrolysis cuts the ester C–O bond: the released fatty acid has no glycerol carbon and no other fatty acid's carbonyl.", "La hidrólisis corta el enlace éster C–O: el ácido graso liberado no tiene carbonos del glicerol ni el carbonilo de otro ácido graso.", absent=GLYC + ["a", "c"])
f("lip-hsl-fa", "lipolysis", 3, "products", "Palmitate", CARBOXYL, "c", M, "mechanism: HSL position as drawn (review)", "The fatty acid released by HSL carries its own carbonyl carbon (c).", "El ácido graso liberado por la HSL se lleva su propio carbono carbonilo (c).")
f("lip-hsl-fa-clean", "lipolysis", 3, "products", "Palmitate", None, None, T, L8 + " ch. 17", "The fatty acid released by HSL has no glycerol carbon and no other fatty acid's carbonyl.", "El ácido graso liberado por la HSL no tiene carbonos del glicerol ni el carbonilo de otro ácido graso.", absent=GLYC + ["a", "b"])
f("lip-mg-central", "lipolysis", 3, "products", "Monoacylglycerol", "[CX4;H1]", "G2", T, L8 + " ch. 17", "The central carbon of the monoacylglycerol is still glycerol C2.", "El carbono central del monoacilglicerol sigue siendo el C2 del glicerol.")
f("lip-mgl-fa-clean", "lipolysis", 4, "products", "Palmitate", None, None, T, L8 + " ch. 17", "The last fatty acid leaves without any glycerol carbon or other fatty acid's carbonyl.", "El último ácido graso sale sin ningún carbono del glicerol ni el carbonilo de otro ácido graso.", absent=GLYC + ["b", "c"])
f("lip-glycerol-central", "lipolysis", 4, "products", "Glycerol", "[CX4;H1]", "G2", T, L8 + " ch. 17", "The central carbon of free glycerol is C2.", "El carbono central del glicerol libre es el C2.")
f("lip-glycerol-no-fa-carbon", "lipolysis", 4, "products", "Glycerol", None, None, T, L8 + " ch. 17", "Glycerol keeps its own three carbons and none from the fatty acids.", "El glicerol conserva sus tres carbonos y ninguno de los ácidos grasos.", absent=FA_ALL)

# ---- Ketolysis: B1-B4 number the ketone body as butyrate (B1 carboxyl ... B4 methyl)
f("kl-bhb-methyl", "ketolysis", 2, "substrates", "D-β-Hydroxybutyrate", "[CH3]", "B4", T, L8 + " ch. 17", "The methyl of β-hydroxybutyrate is C4 of the butyrate skeleton.", "El metilo del β-hidroxibutirato es el C4 del esqueleto de butirato.")
f("kl-bhb-carboxyl", "ketolysis", 2, "substrates", "D-β-Hydroxybutyrate", CARBOXYL, "B1", T, L8 + " ch. 17", "The carboxyl of β-hydroxybutyrate is C1.", "El carboxilo del β-hidroxibutirato es el C1.")
f("kl-bhb-carbinol", "ketolysis", 2, "substrates", "D-β-Hydroxybutyrate", "[CX4;H1;$(C[OH])]", "B3", T, L8 + " ch. 17", "The carbon bearing the hydroxyl is the β carbon, C3.", "El carbono que lleva el hidroxilo es el carbono β, C3.")
f("kl-acac-ketone", "ketolysis", 2, "products", "Acetoacetate", "[CX3;$(C(=O)([CH3])[CH2])]", "B3", T, L8 + " ch. 17", "The dehydrogenase oxidises C3 to the ketone and leaves the skeleton untouched.", "La deshidrogenasa oxida el C3 hasta la cetona y deja intacto el esqueleto.")
f("kl-scot-thioester", "ketolysis", 3, "products", "Acetoacetyl-CoA", THIOESTER, "B1", T, L8 + " ch. 17", "The CoA is transferred onto the carboxyl of acetoacetate, so the thioester carbon is C1.", "La CoA se transfiere al carboxilo del acetoacetato, así que el carbono tioéster es el C1.")
f("kl-scot-no-succinate-carbon", "ketolysis", 3, "products", "Acetoacetyl-CoA", None, None, T, L8 + " ch. 17", "The transferase moves only CoA: no succinate carbon enters acetoacetyl-CoA.", "La transferasa mueve solo la CoA: ningún carbono del succinato entra al acetoacetil-CoA.", absent=["S1", "S2", "S3", "S4"])
f("kl-scot-no-ketone-carbon", "ketolysis", 3, "products", "Succinate", None, None, T, L8 + " ch. 17", "No ketone-body carbon enters succinate.", "Ningún carbono del cuerpo cetónico entra al succinato.", absent=["B1", "B2", "B3", "B4"])
f("kl-thiolase-methyl", "ketolysis", 4, "products", "Acetyl-CoA", "[CH3]", "B4/B2", T, L8 + " ch. 17", "Thiolase cuts between C2 and C3: each acetyl-CoA methyl is C4 or C2 (the two acetyl-CoA are identical).", "La tiolasa corta entre C2 y C3: cada metilo de acetil-CoA es el C4 o el C2 (los dos acetil-CoA son idénticos).")
f("kl-thiolase-carbonyl", "ketolysis", 4, "products", "Acetyl-CoA", "[CX3]=O", "B3/B1", T, L8 + " ch. 17", "Each acetyl-CoA carbonyl is C3 or C1.", "Cada carbonilo de acetil-CoA es el C3 o el C1.")

# ---- Glycogen: numbers are the positions in each glucosyl residue (C1-C6), every residue numbered separately
PHOS_C1 = "[CX4;R]([OX2][PX4])"
PHOS_C6 = "[CH2][OX2][PX4]"
TERMINAL_C1 = "[CX4;R;$([CX4;R]1([OX2][CX4;R])[OX2;R][CX4;R]([CH2][OX2H])[CX4;R]([OX2H])[CX4;R]([OX2H])[CX4;R]1[OX2H])]"
f("gs-pgm-g6p-c6", "glycogenesis", 2, "substrates", "Glucose-6-phosphate", PHOS_C6, "6", T, L8 + " ch. 15", "Glucose 6-phosphate carries its phosphate on C6.", "La glucosa 6-fosfato lleva el fosfato en el C6.")
f("gs-pgm-g1p-c1", "glycogenesis", 2, "products", "Glucose-1-phosphate", PHOS_C1, "1", T, L8 + " ch. 15", "Phosphoglucomutase leaves the phosphate on C1, the anomeric carbon.", "La fosfoglucomutasa deja el fosfato en el C1, el carbono anomérico.")
f("gs-uppase-udpg-c1", "glycogenesis", 3, "products", "UDP-glucose", "[CX4;R]([OX2][#0])", "1", T, L8 + " ch. 15", "UDP is attached to the anomeric carbon (C1) of glucose.", "El UDP está unido al carbono anomérico (C1) de la glucosa.")
f("gs-synthase-new-c1", "glycogenesis", 5, "products", "Glycogen (n+1 residues)", TERMINAL_C1, "1", T, L8 + " ch. 15", "The glucose added by glycogen synthase joins through its C1 (α-1,4 bond to the 4-OH of the chain end), and its own 4-OH is the new free end.", "La glucosa añadida por la glucógeno sintasa se une por su C1 (enlace α-1,4 al 4-OH del extremo de la cadena) y su propio 4-OH es el nuevo extremo libre.")
f("gs-branch-c6", "glycogenesis", 7, "products", "Glycogen (new α-1,6 branch point)", "[CH2;$(C[OX2][CX4;R])]", "6", T, L8 + " ch. 15", "The branch is attached to the C6 oxygen of a residue inside the chain.", "La rama se une al oxígeno del C6 de un residuo del interior de la cadena.")
f("gs-branch-c1", "glycogenesis", 7, "products", "Glycogen (new α-1,6 branch point)", "[CX4;R;$([CX4;R]([OX2][CH2])[OX2;R])]", "1", T, L8 + " ch. 15", "The transferred block joins the branch point through its C1 (α-1,6 bond).", "El bloque transferido se une al punto de ramificación por su C1 (enlace α-1,6).")
f("gl-gp-g1p-c1", "glycogenolysis", 2, "products", "Glucose-1-phosphate", PHOS_C1, "1", T, L8 + " ch. 15", "Phosphorolysis puts the phosphate on C1 of the residue released from the chain end.", "La fosforólisis pone el fosfato en el C1 del residuo liberado del extremo de la cadena.")
f("gl-debranch-glucose-c1", "glycogenolysis", 4, "products", "Glucose", ANOMERIC, "1", T, L8 + " ch. 15", "The free glucose released at the branch point is the residue that was α-1,6-linked, so it leaves from its C1.", "La glucosa libre que sale en el punto de ramificación es el residuo unido por α-1,6, por lo que sale por su C1.")
f("gl-debranch-c6-free", "glycogenolysis", 4, "products", "Branch-point residue with a free 6-OH", CH2OH, "6", T, L8 + " ch. 15", "Hydrolysing the α-1,6 bond leaves a free 6-OH on the branch-point residue.", "La hidrólisis del enlace α-1,6 deja un 6-OH libre en el residuo del punto de ramificación.")
f("gl-pgm-g1p-c1", "glycogenolysis", 5, "substrates", "Glucose-1-phosphate", PHOS_C1, "1", T, L8 + " ch. 15", "Phosphoglucomutase starts from the phosphate on C1.", "La fosfoglucomutasa parte del fosfato en el C1.")
f("gl-pgm-g6p-c6", "glycogenolysis", 5, "products", "Glucose-6-phosphate", PHOS_C6, "6", T, L8 + " ch. 15", "and moves it to C6.", "y lo traslada al C6.")

out = Path(__file__).resolve().parents[1] / "src/data/shared/canonicalTraces.json"
ids = [x["id"] for x in FACTS]
assert len(ids) == len(set(ids)), "duplicate ids"
doc = {
    "_comment": "Facts about where each carbon goes, written from textbooks / mechanisms and checked against the carbonLabels of the pathway files by scripts/check-canonical-traces.py. Rendered for review in docs/canonical-carbon-traces.md.",
    "facts": FACTS,
}
out.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(len(FACTS), "facts ->", out)
