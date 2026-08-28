# Raport wydajności

Data testu: 2026-08-28.

## Budżet produkcyjny

| Składnik | Wynik |
| --- | ---: |
| Cały `dist` | 7,36 MB |
| Dwa MP4 | 6,03 MB |
| JS produkcyjny | 6,63 kB / 2,91 kB gzip |
| CSS produkcyjny | 22,12 kB / 7,93 kB gzip |
| Liczba filmów w `dist` | 2 |
| Audio tracks | 0 |

Limit `verify-dist` wynosi 10 MB. Build nie zawiera masterów, preview, plików RAW ani source map.

## Media

Finalne pliki: H.264 High, CRF 18, preset slow, GOP 72, 1280×720, 24 fps, yuv420p, BT.709, faststart.

- Borealis: 9,5 s, 2,80 MB, VMAF mean 96,324.
- Australis: 9,0 s, 3,23 MB, VMAF mean 96,960.
- Po offline crossfade błąd szwu wynosi odpowiednio 0,38× i 0,20× typowej różnicy między sąsiednimi klatkami.

Wybrano pojedyncze źródło H.264, ponieważ w audycie wizualnym zachowało więcej drobnych gwiazd i krawędzi kurtyn niż mniejsze VP9/AV1, a na Androidzie korzysta z powszechnego sprzętowego dekodowania.

## Runtime desktop

Sprawdzone widoki:

- 1440×900: cztery pełne kompozycje, ukryty scrollbar, natywny scroll;
- 390×844: dedykowana kompozycja portrait, etykiety i fakty bez wyjścia poza viewport;
- reduced motion: postery zamiast autoplay, interakcje i fakty pozostają dostępne.

Kod nie pollowa geometrii w pętli. Używa dwóch `IntersectionObserver`: pasa środka do aktywnego rozdziału i większego marginesu do prewarm. Animacje diagramów zmieniają małą liczbę właściwości SVG/CSS.

Świeży start podpina wyłącznie film bieżącego rozdziału. Źródło filmu oddalonego od strefy prewarm jest odpinane po 1,8 s, co czyści bufor dekodera. Przy `prefers-reduced-motion` źródła MP4 nie są podpinane, a istniejące bufory są zwalniane.

## Android emulator

Urządzenie: Pixel 3a, Android API 34, Chrome; portrait 1080×2220 i landscape 2220×1080.

Scenariusze:

- 1→2→3→4, reverse 4→3→2→1;
- szybki wyścig 1→4→3;
- 2↔3;
- interakcje wyboru emisji oraz bieguna/energii;
- background/foreground;
- obrót portrait→landscape;
- symulowane 4G: 150 ms RTT, 1,5 Mb/s download, 0,75 Mb/s upload, cache wyłączony.

Wyniki:

- w sekcjach 1 i 3 gra dokładnie właściwy film;
- w sekcjach 2 i 4 oba filmy są zatrzymane;
- maksimum jednocześnie grających filmów: 1;
- po `visibilityState=hidden`: oba filmy `suspended`, oba paused;
- po powrocie w sekcji 3: tylko Australis `active` i playing;
- dropped frames: 3 / 782, czyli 0,38%; próg testu: 3%;
- przy 4G oba postery były obecne, a docelowy film osiągnął `readyState=4`; drugi pozostał cold.

Zrzuty referencyjne: [portrait](testing/android-portrait.png) i [landscape](testing/android-landscape.png).

## Świadome ograniczenia

- Nie dodano osobnego encode portrait: źródłowe 720p i per-film `object-position` dają poprawny perceived quality bez podwojenia transferu.
- Nie dodano WebGL ani cząstek: nie zwiększały czytelności mechanizmu, a podniosłyby koszt GPU.
- Nie dodano service workera: aktualny rozmiar i hosting nie uzasadniają dodatkowego cache lifecycle.
