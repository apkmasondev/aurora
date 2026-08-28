# Audyt materiałów wideo

Data audytu: 2026-08-28. Analiza została wykonana przed rozpoczęciem implementacji.

## Źródła

| Materiał | Kontener / kodek | Obraz | Czas / klatki | Bitrate wideo | Audio | GOP | Kolor |
| --- | --- | --- | --- | ---: | --- | --- | --- |
| Aurora Borealis | MP4 / H.264 High | 1280×720, yuv420p, progressive | 10,000 s / 240 @ 24 fps | 2,13 Mb/s | AAC LC 128 kb/s | 1 klatka I na początku; praktycznie 10 s | brak metadanych primaries/transfer/matrix |
| Aurora Australis | MP4 / H.264 High | 1280×720, yuv420p, progressive | 10,000 s / 240 @ 24 fps | 2,70 Mb/s | AAC LC 128 kb/s | 1 klatka I na początku; praktycznie 10 s | brak metadanych primaries/transfer/matrix |

Oba pliki są materiałami generowanymi, zapisanymi przez enkoder oznaczony jako `Google`. Oba zawierają ścieżkę audio, dlatego nie mogą wejść do produkcji bez przetworzenia.

## Ocena wizualna

### Borealis

- Kamera jest statyczna. Krajobraz stanowi stabilną kotwicę: ośnieżone pasmo i zamarznięta równina zajmują dolne 30–35% kadru.
- Zielono-turkusowe kurtyny przemieszczają się głównie pionowo i ukośnie. Największa aktywność jest w górnej i środkowej części.
- Drobne gwiazdy są liczne i podatne na zanikanie po kompresji.
- Najbezpieczniejsza strefa tekstowa desktop: dolny lewy kwadrant z kontrolowanym przyciemnieniem; portrait: dolna część ponad horyzontem.
- Rekomendowany `object-position`: desktop `50% 50%`, portrait `51% 50%`, landscape mobile `50% 48%`.
- Nie wykryto ruchu kamery ani chmur. Występuje generatywna miękkość drobnych krawędzi kurtyn, ale bez destabilizacji krajobrazu.

### Australis

- Kamera jest statyczna. Ciemne morze/lód i góry lodowe zajmują dolne 25–30% kadru.
- Czerwono-fioletowa kurtyna otwiera się z prawej strony i okresowo wypełnia środek; zielone emisje pozostają niżej.
- Lewa połowa nieba zapewnia oddech kompozycyjny, ale nie jest pusta: zawiera liczne gwiazdy i pas Drogi Mlecznej.
- Najbezpieczniejsza strefa tekstowa desktop: dolny prawy kwadrant z przyciemnieniem; portrait: dolna część nad górami lodowymi.
- Rekomendowany `object-position`: desktop `50% 50%`, portrait `56% 50%`, landscape mobile `52% 48%`.
- W przejściach czerwieni i fioletu materiał ujawnia największe ryzyko bandingu oraz zlewania chromy.

## Bramka jakości pętli

Pomiar wykonano na wszystkich 240 klatkach po redukcji do luminancji 160×90. MSE bezpośredniego przejścia ostatnia→pierwsza zostało porównane ze średnim MSE sąsiednich klatek.

| Materiał | Średnie MSE sąsiednich klatek | MSE bezpośredniego seam | Seam / typowy ruch | Skok luminancji |
| --- | ---: | ---: | ---: | ---: |
| Borealis | 10,56 | 147,14 | 13,93× | 0,39 poziomu 8-bit |
| Australis | 30,30 | 516,76 | 17,06× | 1,24 poziomu 8-bit |

Wniosek: oba pliki nie są seamless. Skok dotyczy geometrii kurtyn, nie tylko ekspozycji, dlatego samo wyrównanie jasności byłoby niewystarczające.

Najlepsze wewnętrzne cięcia (`0,125→9,625 s` Borealis oraz `0,125→8,708 s` Australis) obniżyły seam do 1,91× i 1,64× typowego ruchu, ale pozostawiały zmianę kierunku/kształtu kurtyn. Zostały odrzucone.

## Wybrana naprawa offline

- **Borealis:** 0,5 s blend końcówki `9,5→10,0 s` z początkiem `0,0→0,5 s`; korpus `0,5→9,5 s`; finalnie 9,5 s / 228 klatek.
- **Australis:** 1,0 s blend końcówki `9,0→10,0 s` z początkiem `0,0→1,0 s`; korpus `1,0→9,0 s`; finalnie 9,0 s / 216 klatek.
- Blend jest wykonywany przed finalną kompresją. Krajobraz pozostaje nieruchomy, więc nie powstaje podwójna krawędź horyzontu.
- Paski kontrolne nie wykazały ghostingu kurtyn. Po naprawie seam wynosi 0,38× typowego ruchu dla Borealis i 0,20× dla Australis.
- Mirrored loop odrzucono: odwrócenie dynamiki kurtyn byłoby rozpoznawalne i sztuczne.

## Materiały diagnostyczne

- [Borealis — contact sheet](media/borealis-contact-sheet.png)
- [Australis — contact sheet](media/australis-contact-sheet.png)
- [Borealis — pierwsza klatka](media/borealis-first.png)
- [Borealis — ostatnia klatka](media/borealis-last.png)
- [Australis — pierwsza klatka](media/australis-first.png)
- [Australis — ostatnia klatka](media/australis-last.png)
- [Borealis — wzmocniona mapa różnicy seam](media/borealis-seam-difference.png)
- [Australis — wzmocniona mapa różnicy seam](media/australis-seam-difference.png)
- [Borealis — przebieg blendu](media/borealis-xfade-strip.png)
- [Australis — przebieg blendu](media/australis-xfade-strip.png)

## Decyzja produkcyjna

Źródła nie trafiają do `public/` ani `dist/`. Produkcyjne filmy powstają z bezstratnych masterów po naprawie pętli i są video-only. Postery pochodzą z pierwszej prezentowanej klatki naprawionego mastera, aby uniknąć błysku ekspozycji przy starcie.
