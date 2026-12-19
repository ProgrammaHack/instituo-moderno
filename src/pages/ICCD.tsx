import { webLink } from "@/lib/siteLinks";
import { hasNamedPeople } from "@/lib/people";
import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/Layout";
import { EditablePeopleList } from "@/components/EditablePeopleList";
import { Editable, EditableImage, usePageContent } from "@/hooks/useEditableContent";
import { useLanguage } from "@/hooks/useLanguage";

import {
  ICCD_SLUG as SLUG, iccdTitle as title, iccdSections as sections, iccdLogos,
  committeeVisibilityKey, committeePeopleKey, newCommitteeMember, iccdResourceFields,
} from "@/data/iccd";

export default function ICCD() {
  const { lang } = useLanguage();
  const { t, set, editMode } = usePageContent(SLUG);
  const committeeVisible = t(committeeVisibilityKey, "false") === "true";
  const committeeHasMembers = hasNamedPeople(t(committeePeopleKey, ""));
  const [savingVisibility, setSavingVisibility] = useState(false);
  const [visibilityError, setVisibilityError] = useState("");

  async function toggleCommitteeVisibility() {
    setSavingVisibility(true);
    setVisibilityError("");
    try {
      await set(committeeVisibilityKey, String(!committeeVisible), { reportErrors: true });
    } catch {
      setVisibilityError("Impossibile salvare la visibilità del Comitato Scientifico.");
    } finally {
      setSavingVisibility(false);
    }
  }
  const pageTitle = t(`hero_title_${lang}`, title);
  return (
    <Layout>
      <Helmet>
        <title>{pageTitle} — SSML Gregorio VII</title>
        <meta name="description" content={t(`chi-siamo_paragraph_0_${lang}`, sections[0][lang].paragraphs[0])} />
      </Helmet>

      <div data-no-translate>
        <section className="bg-brand-deep text-brand-foreground">
          <div className="container-x py-12 md:py-18">
            <div className={editMode ? "grid max-w-xl gap-4" : "max-w-xl"}>
              <div className={editMode ? "" : "sm:hidden"}>
                <EditableImage slug={SLUG} k={iccdLogos[0].key} src={iccdLogos[0].src} alt="ICCD Rome" className="h-auto w-full" loading="eager" />
              </div>
              <div className={editMode ? "" : "hidden sm:block"}>
                <EditableImage slug={SLUG} k={iccdLogos[1].key} src={iccdLogos[1].src} alt="ICCD Rome" className="h-auto w-full" loading="eager" />
              </div>
            </div>
            <h1 className="mt-7 max-w-4xl font-display text-4xl sm:text-5xl md:text-6xl">
              <Editable slug={SLUG} k={`hero_title_${lang}`}>{title}</Editable>
            </h1>
          </div>
        </section>

        <div className="container-x divide-y divide-border">
          {sections.filter(({ id }) => id !== "comitato-scientifico" || (committeeVisible && committeeHasMembers) || editMode).map(({ id, [lang]: content }) => (
            <section
              key={id}
              id={id}
              aria-labelledby={id + "-title"}
              className="scroll-mt-40 py-10 md:py-14"
            >
              <h2 id={id + "-title"} className="mb-5 text-3xl text-brand-deep md:text-4xl">
                <Editable slug={SLUG} k={`${id}_title_${lang}`}>{content.title}</Editable>
              </h2>
              {id === "comitato-scientifico" ? (
                <>
                  {editMode && (
                    <div className="mb-5">
                      <button
                        type="button"
                        disabled={savingVisibility || (!committeeVisible && !committeeHasMembers)}
                        aria-pressed={committeeVisible}
                        onClick={toggleCommitteeVisibility}
                        className="border border-border px-3 py-2 text-sm text-brand hover:bg-brand-soft disabled:opacity-50"
                      >
                        {committeeVisible ? "Nascondi il Comitato dal sito" : "Mostra il Comitato sul sito"}
                      </button>
                      {!committeeHasMembers && <p className="mt-2 text-sm text-muted-foreground">Aggiungi e salva un nome per poter pubblicare il comitato.</p>}
                      {visibilityError && <p className="mt-2 text-sm text-destructive" role="alert">{visibilityError}</p>}
                    </div>
                  )}
                  <EditablePeopleList
                    slug={SLUG}
                    storageKey={committeePeopleKey}
                    defaults={[]}
                    newEntry={newCommitteeMember}
                    addLabel="Aggiungi docente o membro"
                    cvLabel={lang === "en" ? "CV (PDF)" : "Curriculum (PDF)"}
                  />
                </>
              ) : (
                <div className="max-w-3xl space-y-4 font-serif text-lg leading-relaxed">
                  {content.paragraphs.map((paragraph, index) => (
                    <Editable as="p" multiline key={`${lang}-${index}`} slug={SLUG} k={`${id}_paragraph_${index}_${lang}`}>
                      {paragraph}
                    </Editable>
                  ))}
                  {iccdResourceFields(id).map(({ key, kind }) => {
                    const href = webLink(t(key, ""));
                    if (!href) return null;
                    const label = kind === "pdf"
                      ? lang === "en" ? "View document (PDF)" : "Apri documento (PDF)"
                      : lang === "en" ? "Find out more" : "Scopri di più";
                    return (
                      <a key={key} href={href} target="_blank" rel="noreferrer" className="mr-4 inline-block text-base text-brand link-underline">
                        {t(`${key}_label_${lang}`, label)}
                      </a>
                    );
                  })}
                </div>
              )}
            </section>
          ))}
          <div className={`max-w-md py-10 md:py-14 ${editMode ? "grid gap-4" : ""}`}>
            <div className={editMode ? "" : "sm:hidden"}>
              <EditableImage slug={SLUG} k={iccdLogos[2].key} src={iccdLogos[2].src} alt="SSML Gregorio VII e ICCD Rome" className="h-auto w-full" />
            </div>
            <div className={editMode ? "" : "hidden sm:block"}>
              <EditableImage slug={SLUG} k={iccdLogos[3].key} src={iccdLogos[3].src} alt="SSML Gregorio VII e ICCD Rome" className="h-auto w-full" />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
