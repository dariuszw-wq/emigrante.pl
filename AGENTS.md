# Projekt: strona emigrante.pl — instrukcje dla Codex

Właściciel: Dariusz Włodarczyk — „Prawnik — Specjalizacja: Legalizacja Pobytu i Pracy Cudzoziemców”
(NIGDY: adwokat / radca prawny / attorney). Odpowiadaj zawsze po polsku.

## Lokalizacje (od 27.09.2026)
- Katalog projektu: `D:\PROJEKTY\STRONY\emigrante.pl\` — **JEDYNY** katalog tego projektu.
  Nie pracuj w żadnej innej kopii i nie twórz nowych.
- ŹRÓDŁO PRAWDY = repo GitHub https://github.com/dariuszw-wq/emigrante.pl (gałąź `main`).
  Przed każdą pracą: `git pull --ff-only origin main`.
- Stare lokalizacje `C:\Projekty\emigrante.pl\` i `G:\Mój dysk\STRONY\Strona_emigrante.pl\`
  NIE są już używane — do usunięcia przy porządkach.
- Kopie zapasowe: wyłącznie repozytorium GitHub. Bez mirrorów na Google Drive.
- Wszystkie prace prowadzimy w Codex — **nie w Codex Cowork** (żadnych zadań w sandboksie Cowork).

## Priorytety SEO i publikacji (2026-12-28)
Zamiast przełączania języka na jednym URL publikuj każdą wersję jako niezależną stronę HTML z własnym adresem, treścią, metadanymi, canonical, wzajemnymi hreflang i wpisem w sitemap. Traktuj pozycjonowanie we wszystkich językach jako priorytet i sprawdzaj wynik bez JavaScript.
Eksponuj legalizację pobytu, poradnik i aktualności. Oferty pracy i obsługę pracodawców umieszczaj w usługach. Publikuj najpierw polski oryginał, następnie zweryfikowane tłumaczenia, potem odnośniki do właściwych wersji w mediach społecznościowych.

## Podstrony wpisów
Każdy przetłumaczony wpis publikuj na osobnej podstronie w katalogu języka. Zamiast polskiego lub ogólnego tytułu użyj konkretnego tytułu oddającego temat artykułu w języku pełnej treści. Zachowaj identyczny tytuł w karcie wpisu, title, H1, og:title, twitter:title i headline. Sprawdź zgodność językową redakcyjnie przed publikacją. Samo tłumaczenie zapowiedzi nie stanowi tłumaczenia artykułu.

W src/i18n/locales/{lang}.json w blog.items ustaw original na ścieżkę polskiego wpisu, href na /{lang}/blog/{slug}.html oraz przetłumaczone title, excerpt, category, date i właściwe image. W content/{lang}/blog/{slug}.html zapisz treść od akapitów i śródtytułów bez H1. Generator npm run build dodaje nagłówki, metadane, linki zwrotne i wpisy sitemap.

## Aktualności
Stosuj H1, title, śródtytuły H2, minimum 500 znaków ze spacjami w akapitach, co najmniej jeden link wewnętrzny i jeden zewnętrzny do wiarygodnego źródła. Sprawdź każdy język przez npm run audit:articles. To standard redakcyjny serwisu.
Przed emisją reklam sprawdź oryginalność, aktualność i wartość treści, działanie linków, prawa do materiałów oraz zgodność z bieżącymi zasadami Google dla wydawców. Nie umieszczaj reklam przy nawigacji, czacie i przyciskach w sposób sprzyjający przypadkowym kliknięciom. Oddziel je od treści, nie zachęcaj do kliknięć i nie dopuszczaj przewagi reklam nad treścią. Przed aktywacją zweryfikuj politykę prywatności, wymagane zgody i certyfikowaną CMP dla reklam spersonalizowanych w EOG, Wielkiej Brytanii i Szwajcarii.
Źródła: https://support.google.com/adsense/answer/48182?hl=pl oraz https://support.google.com/adsense/answer/13554116?hl=pl

## Stack i wdrożenie
- Vite + React 19 + TypeScript + Tailwind v4 + shadcn/ui; i18n PL/EN/UK/RU/ES (`react-i18next`, osobne ścieżki).
- Hosting: GitHub Pages przez `.github/workflows/deploy.yml`. Push na `main` = deploy (~1 min).
- Przed commitem: `npm run build` musi przejść. Commit kończymy linią
  `Co-Authored-By: Codex Opus 5 <noreply@anthropic.com>`.
- Domena: emigrante.pl (DNS w dhosting/dpanel.pl: 4× A → GitHub Pages, `www` CNAME → `dariuszw-wq.github.io`,
  TXT `google-site-verification` — **nie usuwać**). HTTPS wymuszone. `public/CNAME` zawiera `emigrante.pl`.
- gh CLI: `"C:\Program Files\GitHub CLI\gh.exe"`, zalogowane jako dariuszw-wq.

## Kontakt = czat (nie formularz)
`public/czat-widget.js` + `public/czat-jezyki.js` — ten sam widget co na ekartapobytu.pl, teksty w 5 językach.
Osadzenie i konfiguracja w `index.html`. Dowolny element z atrybutem `data-prc-otworz-czat` otwiera czat.
Zgłoszenia trafiają do wspólnego arkusza Google z polem `site = emigrante.pl`. Supabase nieużywane.

## Automaty (zadania zaplanowane Codex, `C:\Users\PC\.Codex\scheduled-tasks\`)
- `emigrante-monitor-tygodniowy` — poniedziałki 9:00: dostępność, robots, sitemap, canonical,
  Search Console (sc-domain:emigrante.pl), auto-zgłoszenie do indeksu, JSON-LD, wydajność.

## Do uzupełnienia
- Zdjęcia (nazwy plików i rozmiary w `README.md`, sekcja „Zdjęcia — gdzie wgrać”).
- Numer KRAZ w `src/data/contact.ts` i kluczu `footer.about` w słownikach.
- Podstrony (oferty, blog, case studies, polityka prywatności, regulamin) — dziś linki prowadzą do kotwic.
  Po dodaniu polityki prywatności dopisać jej adresy do konfiguracji czatu (`PRC_CZAT.polityka`), żeby
  pojawił się checkbox zgody RODO.

## Fotografie artykułów
Do każdego artykułu dobierz realistyczne zdjęcie w stylu reportażowym, z naturalnym światłem i sceną odpowiadającą tematowi. Użyj tego samego pliku we wszystkich wersjach językowych i umieść na zdjęciu czytelną informację o wykorzystaniu SI.
Na fotografiach artykułów umieszczaj w prawym dolnym rogu zatwierdzone logo Emigrante Poland z limonkową literą „e” i dwunastoma złotymi gwiazdami z pliku public/emigrante-foto.svg.
Na zdjęciach artykułów 1200 × 630 px wtop w lewy dolny róg napis „Zdjęcie wykonane z pomocą SI · AI-generated” białą czcionką Arial Bold 14 px na delikatnym ciemnym gradiencie (początek tekstu x=34, linia bazowa y=601). Zachowaj logo Emigrante Poland o szerokości 300 px w prawym dolnym rogu (x=870, y=535), a przy zmianie rozdzielczości skaluj oba oznaczenia proporcjonalnie.
