# Google Search Console — podpięcie emigrante.pl

Zadanie zapisane 12.12.2026 po zrzucie ekranu pokazującym pusty Search Console
(ekran powitalny „Śledź i zwiększaj skuteczność swojej witryny”, przycisk „Dodaj witrynę”).

**Status: do wykonania.** Wymaga zalogowania na konto Google — tego kroku nie wykonam za Ciebie.
Wszystko, co dało się przygotować po stronie serwisu, jest już zrobione (sekcja 4).

---

## 1. Co właściwie się stało

Search Console nie pokazuje żadnej usługi. Są dwie możliwe przyczyny i od nich zależy, ile pracy
będzie:

| Przyczyna | Jak poznasz | Co trzeba zrobić |
|---|---|---|
| Jesteś zalogowany na **inne konto Google** niż to, na którym usługa powstała | Po przełączeniu konta usługa się pojawia | Nic — wystarczy właściwe konto |
| Usługa została **usunięta** albo nigdy nie istniała na tym koncie | Po przełączeniu kont nadal pusto | Zweryfikować domenę od nowa (sekcja 2) |

Zacznij od sprawdzenia, czy nie chodzi po prostu o konto. W prawym górnym rogu Search Console
kliknij awatar i przejrzyj wszystkie zalogowane konta Google.

## 2. Weryfikacja domeny — stan faktyczny

W DNS domeny **jest już rekord weryfikacyjny Google**, sprawdzony 12.12.2026:

```
emigrante.pl  TXT  "google-site-verification=k-Dyn91oPPpIl3aYpF0_OnnvqZwD77ZgX3SZuFdLmkc"
```

Rzecz, o którą najłatwiej się potknąć: **token weryfikacyjny jest przypisany do konkretnego konta
Google.** Jeżeli dziś logujesz się na inne konto niż to, dla którego ten token wygenerowano, Google
go nie uzna. Trzeba będzie wygenerować nowy — ale **starego nie usuwaj**, tylko dodaj drugi rekord
TXT obok. Domena może mieć wiele rekordów weryfikacyjnych naraz i tak jest bezpieczniej.

Kroki:

1. Search Console → **Dodaj witrynę** → lewy kafelek **Domena** → wpisz `emigrante.pl`
   (bez `https://` i bez `www`).
2. Google pokaże rekord TXT do dodania.
   - Jeśli pokazany token to ten sam co wyżej — kliknij **Zweryfikuj**, powinno przejść od razu.
   - Jeśli inny — skopiuj go i dodaj jako **nowy, dodatkowy** rekord TXT (sekcja 3), odczekaj
     kilkanaście minut, potem **Zweryfikuj**.
3. Wybieraj usługę typu **Domena**, nie „Prefiks adresu URL”. Domena obejmuje `http`, `https`,
   `www` i wszystkie subdomeny w jednym miejscu — przy prefiksie musiałbyś zakładać kilka usług.

## 3. Gdzie dodać rekord TXT

Panel **dhosting / dpanel.pl** → domena `emigrante.pl` → strefa DNS.

Dodajesz rekord:

| Pole | Wartość |
|---|---|
| Typ | `TXT` |
| Nazwa / host | puste albo `@` (czyli sama domena) |
| Wartość | `google-site-verification=…` — dokładnie to, co pokaże Google |
| TTL | domyślny |

**Czego nie ruszać w strefie DNS:**

- czterech rekordów `A` kierujących na GitHub Pages,
- rekordu `CNAME` dla `www` → `dariuszw-wq.github.io`,
- istniejącego rekordu `google-site-verification` z sekcji 2.

Skasowanie któregokolwiek z nich zdejmuje stronę albo psuje weryfikację.

## 4. Co jest już gotowe po stronie serwisu

Sprawdzone na żywo 12.12.2026 — żadna z tych rzeczy nie blokuje indeksowania:

- `https://emigrante.pl/sitemap.xml` odpowiada kodem 200 i zawiera **15 adresów**;
- `robots.txt` zezwala na indeksowanie i wskazuje mapę witryny;
- strona główna i artykuły mają poprawny `canonical`, bez `noindex`;
- `404.html` ma `noindex, follow` i nie ma `canonical` — dzięki temu nie zgłasza się jako duplikat
  strony głównej (to była przyczyna starego ostrzeżenia „Alternatywna strona zawierająca prawidłowy
  tag strony kanonicznej”);
- strona działa po HTTPS, `www` przekierowuje na domenę główną.

## 5. Po udanej weryfikacji — kolejność działań

1. **Mapy witryny** → dodaj `sitemap.xml`. To jedyny adres, który trzeba podać.
2. **Sprawdzenie adresu URL** → wklej adres strony głównej → **Poproś o zindeksowanie**.
3. Powtórz dla artykułów. Google przyjmuje ograniczoną liczbę zgłoszeń dziennie, więc rozłóż je na
   kilka dni, zaczynając od najnowszych.

### Adresy do zgłoszenia (15, stan 12.12.2026)

```
https://emigrante.pl/
https://emigrante.pl/blog/kontrola-pip-agencja-zatrudnienia-cudzoziemcy.html
https://emigrante.pl/blog/zawody-deficytowe-2027-zezwolenie-na-prace.html
https://emigrante.pl/blog/karta-pobytu-przyspieszenie.html
https://emigrante.pl/blog/oplata-skarbowa-cudzoziemcy-pelnomocnictwo.html
https://emigrante.pl/blog/dobrowolne-chorobowe-2027-cudzoziemiec-zus.html
https://emigrante.pl/blog/dzien-wolny-za-swieto-w-sobote-urlop.html
https://emigrante.pl/blog/obywatelstwo-polskie-zmiany-b2-test-obywatelski.html
https://emigrante.pl/blog/800-plus-cudzoziemiec-aktywnosc-zawodowa.html
https://emigrante.pl/blog/300-plus-dobry-start-cudzoziemcy.html
https://emigrante.pl/blog/adwokat-radca-prawny-sprawy-cudzoziemcow.html
https://emigrante.pl/blog/dyrektywa-jedno-zezwolenie-2024-1233-polska.html
https://emigrante.pl/blog/wjazd-do-polski-srodki-finansowe-projekt-mswia.html
https://emigrante.pl/blog/komornik-2027-kwoty-wolne-od-potracen.html
https://emigrante.pl/blog/wypadek-pracownika-sezonowego-w-rolnictwie-odszkodowanie.html
```

Aktualną listę zawsze wygenerujesz z mapy witryny:

```bash
curl -s https://emigrante.pl/sitemap.xml | grep -o "<loc>[^<]*" | sed 's/<loc>//'
```

## 6. Czego się spodziewać

Pierwsze dane w raporcie skuteczności pojawiają się zwykle **po kilku dniach**, a pełny obraz
indeksowania po **dwóch–trzech tygodniach**. Pusty raport dzień po weryfikacji nie oznacza błędu.

Serwis był wcześniej indeksowany, więc historia nie przepadła — Search Console pokaże dane
wstecz, gdy tylko usługa zostanie zweryfikowana.

## 7. Monitor tygodniowy — do rozważenia po weryfikacji

W `C:\Users\PC\.claude\scheduled-tasks\` jest zadanie **`emigrante-monitor-tygodniowy`**,
**wyłączone od 7.10.2026** (poniedziałki 9:00: dostępność, robots, sitemap, canonical, Search
Console, automatyczne zgłaszanie nowych adresów do indeksu, dane strukturalne, wydajność).

Nie włączam go samodzielnie — zgodnie z zasadą projektu automaty uruchamiamy tylko na wyraźne
polecenie. Po zweryfikowaniu usługi warto do niego wrócić, bo właśnie wtedy zaczyna mieć sens:
dziś nie miałby dostępu do Search Console.
