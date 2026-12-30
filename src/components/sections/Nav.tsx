import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function Links({ close }: { close: () => void }) {
  const { t } = useTranslation();
  return <>
    <a href="#legalizacja" onClick={close}>{t("nav.legal")}</a>
    <a href="#poradnik" onClick={close}>{t("nav.guide")}</a>
    <a href="#aktualnosci" onClick={close}>{t("nav.news")}</a>
    <details className="relative" onBlur={e => {
      if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false;
    }} onKeyDown={e => {
      if (e.key === "Escape") {
        e.currentTarget.open = false;
        e.currentTarget.querySelector("summary")?.focus();
      }
    }}>
      <summary className="cursor-pointer">{t("nav.services")}</summary>
      <div className="grid gap-4 p-5 bg-white shadow-card rounded-xl xl:absolute xl:right-0 xl:top-full xl:mt-3 xl:w-64"
        onClick={e => { e.currentTarget.closest("details")!.open = false; close(); }}>
        <a href="#pracodawcy">{t("nav.employers")}</a>
        <a href="#oferty">{t("nav.jobs")}</a>
        <a href="#uslugi">{t("services.kicker")}</a>
        <a href="#realizacje">{t("nav.cases")}</a>
      </div>
    </details>
  </>;
}

export function Logo({ className }: { className?: string }) {
  return (
    <a
      href="#"
      className={cn("block w-[min(212px,60vw)]", className)}
    >
      <img src="/emigrante-foto.svg" alt="Emigrante Europa" width="212" height="50" className="block h-auto max-w-full" />
    </a>
  );
}

export function Nav() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-20 bg-ground/92 backdrop-blur-[10px] border-b border-navy/8">
      <div className="container-site py-[14px] flex items-center justify-between gap-x-6 gap-y-4 flex-wrap">
        <Logo />

        <div className="hidden xl:flex gap-x-5 gap-y-4 text-[15px] font-semibold flex-wrap min-w-0">
          <Links close={() => setOpen(false)} />
        </div>

        <div className="hidden xl:flex gap-[10px]">
          <Button asChild variant="lime" size="md">
            <button type="button" data-prc-otworz-czat="nav">{t("nav.contact")}</button>
          </Button>

        </div>

        <button
          type="button"
          className="xl:hidden size-11 grid place-items-center rounded-full border-[1.5px] border-navy/18 cursor-pointer"
          aria-label={t("nav.menu")}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="xl:hidden border-t border-navy/8 bg-ground">
          <div className="container-site py-4 grid gap-3 text-[15px] font-semibold">
            <Links close={() => setOpen(false)} />
            <div className="flex gap-[10px] pt-2 flex-wrap">
              <Button asChild variant="lime" size="md">
                <button type="button" data-prc-otworz-czat="nav-mobile" onClick={() => setOpen(false)}>{t("nav.contact")}</button>
              </Button>

            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
