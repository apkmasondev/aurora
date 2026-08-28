# Audyt wydania

Data: 2026-08-28.

## Produkt

- [x] Cztery rozdziały tworzą rytm spektakl → odkrywanie → spektakl → synteza.
- [x] Borealis i Australis są opisane jako dwa biegunowe warianty tego samego zjawiska.
- [x] Kolor jest powiązany z gazem, wysokością i energią, bez reguły „północ zielona / południe czerwona”.
- [x] Sekcje 2 i 4 mają po jednym głównym, reagującym assetcie SVG i nie używają kart.
- [x] Branding, favicon i OG są finalne; publiczny copy jest po polsku.

## Media i runtime

- [x] Szwy obu pętli naprawiono offline i sprawdzono klatkowo.
- [x] Finalne MP4 nie mają ścieżek audio.
- [x] Codec, CRF, GOP i rozdzielczość wynikają z benchmarku H.264/VP9/AV1/HEVC.
- [x] W stanie stabilnym gra maksymalnie jeden film.
- [x] Sekcje 2 i 4 pauzują oba filmy.
- [x] Spóźniony `play()` nie może nadpisać nowszego stanu.
- [x] Page Visibility zawiesza oba filmy i wznawia tylko właściwy.
- [x] Postery odpowiadają pierwszej prezentowanej klatce.
- [x] Reduced motion zastępuje autoplay posterami.

## UX i dostępność

- [x] Natywny scroll działa, scrollbar jest ukryty, snap ma tryb `proximity`.
- [x] Portrait i landscape sprawdzone na realnym emulatorze Android.
- [x] Hover ma odpowiednik click/tap; radio obsługuje strzałki klawiatury.
- [x] Każda interakcja ma widoczny focus i stan ARIA.
- [x] Kolor nie jest jedynym nośnikiem: każda emisja ma gaz i zakres wysokości.
- [x] `lang=pl`, semantyczne sekcje, skip link i opisane diagramy SVG.

## Jakość techniczna

- [x] ESLint, TypeScript strict i Vitest przechodzą.
- [x] Build Vite przechodzi, `dist` ma 7,36 MB.
- [x] `verify-dist` blokuje placeholdery, debug i eksperymentalne media.
- [x] `verify-media` potwierdza codec, wymiary, fps, pixel format, czas i brak audio.
- [x] CI jest przypięte do Node 24.20.0 w `.nvmrc`, a lokalnie wspierany jest zakres Node `>=24.12 <25` wymuszany przez `devEngines`.
- [x] Oficjalne akcje Pages są przypięte do zweryfikowanych, pełnych SHA; uprawnienia `pages: write` i `id-token: write` otrzymuje wyłącznie job wdrożeniowy.
- [x] Brak service workera, martwego kodu, TODO, source map i zależności bez użycia.

## Metadata i publikacja

- [x] Title, description, favicon, theme color, robots, Open Graph i Twitter Card.
- [x] Canonical i OG wskazują `https://apkmasondev.github.io/aurora/`, zgodnie z lokalnym profilem GitHub CLI i nazwą projektu.
- [x] Workflow wykonuje pełny pipeline jakości przed deploymentem.
- [ ] Produkcyjny deployment nie został wykonany lokalnie: katalog nie miał repozytorium/remote, a zastany token profilu GitHub CLI był nieważny. Po utworzeniu lub podłączeniu repo `apkmasondev/aurora` push na `main` uruchomi gotowy workflow.

Jeśli docelowy właściciel lub nazwa repozytorium są inne, przed pierwszym wydaniem trzeba zmienić trzy bezwzględne adresy w `index.html` (canonical, `og:url`, `og:image`). `verify-dist` blokuje adresy przykładowe, ale celowo nie zgaduje innego właściciela.
