import type { Lang } from "../store/useAppStore";

// One-page overview shown before step 1 of amino acid catabolism: all
// twenty amino acids grouped by which of the seven central-metabolism
// molecules their carbon skeleton enters as, with glucogenic/ketogenic
// fates marked. Table-shaped rather than step-shaped, since the whole
// point here is the map, not a sequence of reactions.

interface EntryGroup {
  molecule: string;
  fate: "glucogenic" | "ketogenic";
  aminoAcids: { name: string; dual?: boolean }[];
}

const GROUPS: Record<Lang, EntryGroup[]> = {
  en: [
    { molecule: "Pyruvate", fate: "glucogenic", aminoAcids: [{ name: "Alanine" }, { name: "Cysteine" }, { name: "Glycine" }, { name: "Serine" }, { name: "Threonine", dual: true }] },
    { molecule: "Oxaloacetate", fate: "glucogenic", aminoAcids: [{ name: "Aspartate" }, { name: "Asparagine" }] },
    { molecule: "α-Ketoglutarate", fate: "glucogenic", aminoAcids: [{ name: "Glutamate" }, { name: "Glutamine" }, { name: "Histidine" }, { name: "Proline" }, { name: "Arginine" }] },
    { molecule: "Succinyl-CoA", fate: "glucogenic", aminoAcids: [{ name: "Valine" }, { name: "Methionine" }, { name: "Isoleucine", dual: true }] },
    { molecule: "Fumarate", fate: "glucogenic", aminoAcids: [{ name: "Phenylalanine", dual: true }, { name: "Tyrosine", dual: true }] },
    { molecule: "Acetyl-CoA / Acetoacetate", fate: "ketogenic", aminoAcids: [{ name: "Leucine" }, { name: "Lysine" }, { name: "Tryptophan", dual: true }] },
  ],
  es: [
    { molecule: "Piruvato", fate: "glucogenic", aminoAcids: [{ name: "Alanina" }, { name: "Cisteína" }, { name: "Glicina" }, { name: "Serina" }, { name: "Treonina", dual: true }] },
    { molecule: "Oxalacetato", fate: "glucogenic", aminoAcids: [{ name: "Aspartato" }, { name: "Asparagina" }] },
    { molecule: "α-Cetoglutarato", fate: "glucogenic", aminoAcids: [{ name: "Glutamato" }, { name: "Glutamina" }, { name: "Histidina" }, { name: "Prolina" }, { name: "Arginina" }] },
    { molecule: "Succinil-CoA", fate: "glucogenic", aminoAcids: [{ name: "Valina" }, { name: "Metionina" }, { name: "Isoleucina", dual: true }] },
    { molecule: "Fumarato", fate: "glucogenic", aminoAcids: [{ name: "Fenilalanina", dual: true }, { name: "Tirosina", dual: true }] },
    { molecule: "Acetil-CoA / Acetoacetato", fate: "ketogenic", aminoAcids: [{ name: "Leucina" }, { name: "Lisina" }, { name: "Triptófano", dual: true }] },
  ],
};

const TXT: Record<Lang, Record<string, string>> = {
  en: {
    heading: "Where the twenty amino acids land",
    glucogenicTag: "Glucogenic",
    ketogenicTag: "Ketogenic",
    dualTag: "also ketogenic",
    dualNote: "★ marks amino acids with a dual fate — part of their carbon skeleton is also ketogenic",
    onlyKetogenicHeading: "Exclusively ketogenic",
    onlyKetogenicNote: "Leucine and lysine never touch a TCA cycle intermediate — they can't be used to make new glucose no matter how much fuel the body needs.",
  },
  es: {
    heading: "Dónde terminan los veinte aminoácidos",
    glucogenicTag: "Glucogénico",
    ketogenicTag: "Cetogénico",
    dualTag: "también cetogénico",
    dualNote: "★ marca a los aminoácidos con destino dual — parte de su esqueleto de carbono también es cetogénico",
    onlyKetogenicHeading: "Exclusivamente cetogénicos",
    onlyKetogenicNote: "La leucina y la lisina nunca tocan un intermediario del ciclo de Krebs — no pueden usarse para producir glucosa nueva sin importar cuánto combustible necesite el cuerpo.",
  },
};

function AminoAcidChip({ name, dual }: { name: string; dual?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg bg-parchment-surface dark:bg-chalkboard-surface border border-parchment-border dark:border-chalkboard-border text-parchment-ink dark:text-chalkboard-ink">
      {name}
      {dual && <span className="text-nadph dark:text-nadph-dark">★</span>}
    </span>
  );
}

function GroupCard({ group, fateLabel }: { group: EntryGroup; fateLabel: string }) {
  const isKetogenic = group.fate === "ketogenic";
  return (
    <div className="px-3 py-3 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt">
      <div className="flex items-center gap-2 flex-wrap mb-2">
        <span className="text-sm font-semibold text-parchment-ink dark:text-chalkboard-ink">{group.molecule}</span>
        <span
          className={`text-[0.62rem] uppercase tracking-wider font-mono font-bold px-1.5 py-0.5 rounded border ${
            isKetogenic
              ? "border-nadph dark:border-nadph-dark text-nadph dark:text-nadph-dark"
              : "border-substrate dark:border-substrate-dark text-substrate dark:text-substrate-dark"
          }`}
        >
          {fateLabel}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {group.aminoAcids.map((a) => (
          <AminoAcidChip key={a.name} name={a.name} dual={a.dual} />
        ))}
      </div>
    </div>
  );
}

export default function AminoAcidOverview({ lang }: { lang: Lang }) {
  const groups = GROUPS[lang];
  const txt = TXT[lang];
  const glucogenicGroups = groups.filter((g) => g.fate === "glucogenic");
  const ketogenicGroups = groups.filter((g) => g.fate === "ketogenic");

  return (
    <div className="rounded-2xl p-5 mb-4 border bg-parchment-surface border-parchment-border dark:bg-chalkboard-surface dark:border-chalkboard-border">
      <div className="text-[0.68rem] uppercase tracking-wider font-mono font-bold mb-3 text-parchment-soft dark:text-chalkboard-soft">
        {txt.heading}
      </div>

      <div className="flex flex-col gap-2">
        {glucogenicGroups.map((g) => (
          <GroupCard key={g.molecule} group={g} fateLabel={txt.glucogenicTag} />
        ))}
      </div>

      <div className="my-4 border-t border-dashed border-parchment-border dark:border-chalkboard-border" />

      <div className="flex flex-col gap-2">
        {ketogenicGroups.map((g) => (
          <GroupCard key={g.molecule} group={g} fateLabel={txt.ketogenicTag} />
        ))}
      </div>

      <p className="text-[0.72rem] mt-3 text-parchment-soft dark:text-chalkboard-soft">{txt.dualNote}</p>

      <div className="mt-4 pt-4 border-t border-parchment-border dark:border-chalkboard-border">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono mb-2 text-nadph dark:text-nadph-dark">
          {txt.onlyKetogenicHeading}
        </div>
        <p className="text-xs text-parchment-soft dark:text-chalkboard-soft">{txt.onlyKetogenicNote}</p>
      </div>
    </div>
  );
}
