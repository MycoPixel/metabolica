import { Download, Link2 } from "lucide-react";
import type { Lang } from "../../store/useAppStore";
import { listFileName, listFileText, listLink, type PathwayList } from "../../lib/lists";
import { t } from "../../lib/i18n";
import CopyButton from "../CopyButton";
import Dialog, { softButton } from "./Dialog";

function download(list: PathwayList) {
  const url = URL.createObjectURL(new Blob([listFileText(list)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = listFileName(list.name);
  a.click();
  // Revoked a moment later: some browsers read the blob after click() returns.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ShareList({ list, lang, onClose }: { list: PathwayList; lang: Lang; onClose: () => void }) {
  return (
    <Dialog title={`${t(lang, "shareList")}: ${list.name}`} closeLabel={t(lang, "close")} onClose={onClose}>
      <p className="text-sm mb-3 text-parchment-soft dark:text-chalkboard-soft">{t(lang, "shareHow")}</p>
      <div className="flex flex-wrap gap-2">
        <CopyButton
          icon={<Link2 size={14} />}
          label={t(lang, "copyListLink")}
          copiedLabel={t(lang, "copied")}
          getText={() => listLink(list, `${window.location.origin}${window.location.pathname}`)}
        />
        <button type="button" onClick={() => download(list)} className={softButton}>
          <Download size={14} /> {t(lang, "downloadList")}
        </button>
      </div>
    </Dialog>
  );
}
