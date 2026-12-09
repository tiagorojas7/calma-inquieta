import type { PropsWithChildren } from "react";
import { EmphasizedLastWord } from "../atoms/emphasis";
import { PageIntro } from "../organisms/page-intro";

/**
 * The only `h1` of a catalog listing, on the caramel intro band; cards below
 * it use `h2`. A multi-word title takes the accent on its last word; a
 * one-word title stays plain, so a whole title is never set in the accent.
 */
export function CatalogListingPage({
  heading,
  intro,
  children,
}: PropsWithChildren<{ heading: string; intro: string }>) {
  return (
    <>
      <PageIntro
        heading={
          heading.trim().includes(" ") ? (
            <EmphasizedLastWord text={heading} />
          ) : (
            heading
          )
        }
        intro={intro}
      />
      <div className="flex flex-col gap-10 pt-12 pb-section lg:pt-16">
        {children}
      </div>
    </>
  );
}
