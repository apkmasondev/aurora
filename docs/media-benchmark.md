# Benchmark mediów

Wszystkie warianty powstały z tych samych bezstratnych masterów po naprawie pętli, w rozdzielczości źródłowej 1280×720 i 24 fps. Metryki zostały policzone po normalizacji timestampów obu strumieni. Ocena wizualna obejmowała ciemne niebo, gwiazdy, czerwono-fioletowe gradienty i krawędzie kurtyn.

## Kodeki

### Aurora Australis — 9,0 s

| Wariant | Rozmiar | VMAF mean / min | SSIM | Ocena wizualna |
| --- | ---: | ---: | ---: | --- |
| H.264 CRF 18, GOP 2 s | 3,40 MB | 96,947 / 92,232 | 0,997750 | najpełniejsze gwiazdy i najczystsza czerwień; brak widocznego bandingu |
| H.264 CRF 20, GOP 3 s | 2,57 MB | 95,910 / 89,651 | 0,996868 | bardzo dobry, lecz drobne gwiazdy słabną w ruchu |
| VP9 CRF 28, GOP 2 s | 1,47 MB | 93,967 / 87,653 | 0,993477 | mniejszy, ale bardziej miękkie krawędzie fioletowych kurtyn |
| VP9 CRF 30, GOP 3 s | 1,18 MB | 93,271 / 86,339 | 0,992555 | zauważalna utrata najdrobniejszych gwiazd |
| AV1 CRF 28, GOP 2 s | 1,18 MB | 94,230 / 88,382 | 0,994459 | dobry rozmiar; wygładza część struktury nieba |
| AV1 CRF 30, GOP 3 s | 0,99 MB | 93,670 / 87,606 | 0,993950 | najmniejszy, ale gorsza subtelność czerwonego gradientu |
| HEVC CRF 22, GOP 2 s | 1,45 MB | 94,126 / 88,648 | 0,994999 | dobry obraz, niewystarczająca korzyść wobec wsparcia webowego |

### Aurora Borealis — 9,5 s

| Wariant | Rozmiar | VMAF mean / min | SSIM | Ocena wizualna |
| --- | ---: | ---: | ---: | --- |
| H.264 CRF 18, GOP 2 s | 2,90 MB | 96,317 / 92,467 | 0,998197 | najwyższa wierność kurtyn i gwiazd |
| H.264 CRF 20, GOP 3 s | 2,19 MB | 95,300 / 90,916 | 0,997518 | dobry, lecz bardziej miękki w jasnych krawędziach |
| VP9 CRF 28, GOP 2 s | 1,20 MB | 93,490 / 90,419 | 0,995261 | dobre gradienty, słabsza mikrostruktura |
| VP9 CRF 30, GOP 3 s | 1,00 MB | 92,767 / 90,447 | 0,994585 | zbyt agresywne wygładzenie dla hero |
| AV1 CRF 28, GOP 2 s | 1,00 MB | 93,759 / 91,242 | 0,995766 | efektywny, ale bez przewagi wizualnej nad H.264 |
| AV1 CRF 30, GOP 3 s | 0,87 MB | 93,377 / 90,058 | 0,995463 | zanikanie najsłabszych gwiazd |
| HEVC CRF 22, GOP 2 s | 1,15 MB | 93,841 / 90,365 | 0,996077 | dobry obraz, brak uzasadnienia dla osobnego źródła |

Plansze: [Australis](media/australis-codec-comparison.png), [Borealis](media/borealis-codec-comparison.png).

## GOP przy stałym H.264 CRF 18

| Materiał | GOP | Rozmiar | VMAF mean |
| --- | ---: | ---: | ---: |
| Australis | 1 s | 3,69 MB | 96,915 |
| Australis | 2 s | 3,40 MB | 96,947 |
| Australis | 3 s | 3,23 MB | 96,960 |
| Australis | 5 s | 3,14 MB | 96,920 |
| Borealis | 1 s | 3,28 MB | 96,241 |
| Borealis | 2 s | 2,90 MB | 96,317 |
| Borealis | 3 s | 2,80 MB | 96,324 |
| Borealis | 5 s | 2,62 MB | 96,296 |

GOP 1 s jest czystym kosztem w liniowym playbacku. GOP 5 s daje niewielką dalszą oszczędność, ale pogarsza czas odzyskania po błędzie i późny seek diagnostyczny. Wybrano **GOP 3 s (72 klatki)**.

## Finalny wybór

**H.264 High, CRF 18, preset slow, GOP 72, 1280×720, 24 fps, yuv420p, BT.709, MP4 faststart, bez audio.**

Powody:

- łączny transfer obu filmów to ok. 6,03 MB, ale lifecycle nigdy nie dekoduje ich równocześnie;
- H.264 zachowuje najwięcej gwiazd i delikatnych krawędzi, co jest ważniejsze niż wygrana AV1/VP9 w rozmiarze;
- powszechne sprzętowe dekodowanie zmniejsza ryzyko dropped frames i zużycie energii na telefonach;
- jedno źródło eliminuje koszt wyboru i utrzymania kilku wariantów;
- natywne 720p jest wystarczające dla realnego materiału; upscale odrzucono.

Decyzja jest ponownie sprawdzana w emulatorze przez `MediaCapabilities`, `getVideoPlaybackQuality()` i obserwację kilku pętli. Jeśli runtime podważy założenie o sprzętowym dekodowaniu, raport wydajności dokumentuje zmianę.
