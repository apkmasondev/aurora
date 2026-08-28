# Specyfikacja interakcji

## Globalny rytm

Naturalny scroll bez hijackingu. Każda sekcja ma minimum `100dvh`; można użyć `scroll-snap-type: y proximity`, ale nie `mandatory`. Pasek przewijania jest ukryty, a klawiatura, touchpad, touch i Page Up/Down pozostają natywne.

Stały, dyskretny progress pokazuje aktywny rozdział. Linki nawigacji są zwykłymi kotwicami, więc działają bez JavaScriptu.

## Sekcja 02 — Kolor zorzy

Główny asset to pionowy przekrój atmosfery. Cztery okrągłe węzły leżą bezpośrednio na osi wysokości:

| Stan | Zakres orientacyjny | Gaz | Barwa | Skrót faktu |
| --- | --- | --- | --- | --- |
| red | ≥200 km | tlen | czerwony | rzadsze zderzenia pozwalają tlenowi emitować czerwień |
| green | 100–200 km | tlen | zielony | najczęstsza widzialna emisja zorzy |
| blue | 100–200 km | azot | niebieski/fiolet | energia i skład atmosfery zmieniają linię emisji |
| pink | ≤100 km | azot / N₂ | różowy/czerwonofiolet | niższa krawędź kurtyny może błysnąć różem |

Interakcja:

- pointer/touch: wskazanie lub tap w węzeł;
- klawiatura: każdy węzeł jest `button`; strzałki góra/dół zmieniają aktywny stan, Enter/Spacja aktywują;
- focus jest widoczny i nie opiera się wyłącznie na kolorze;
- zmienia się ta sama kurtyna, aktywna warstwa, etykieta wysokości i tekst — nie pojawia się panel ani karta;
- `aria-live="polite"` ogłasza nowy gaz, wysokość i kolor;
- reduced motion usuwa interpolację kurtyny, ale zachowuje natychmiastową zmianę stanu.

## Sekcja 04 — Dwa bieguny

Asset pokazuje jeden system. Słońce pozostaje po lewej, Ziemia i pole w centrum, oba owale są zawsze widoczne.

Interakcja jest jednowymiarowym „przepływem energii” z trzema semantycznymi fazami:

1. **Słońce** — aktywny jest wiatr słoneczny.
2. **Pole** — linie magnetosfery ściskają się po stronie dziennej i prowadzą energię.
3. **Atmosfera** — oba owale rozświetlają się jednocześnie.

Użytkownik przeciąga po niewidzialnym, dostępnym suwaku od Słońca do Ziemi albo używa strzałek. Wizualnie porusza się impuls na istniejącej linii przepływu; nie ma osobnego panelu kontrolnego. `input[type=range]` otrzymuje pełny label i tekstową wartość. Kliknięcie północnego lub południowego owalu może zmienić krótką notę o nazwie, ale nigdy nie wygasza drugiego owalu ani nie sugeruje dwóch mechanizmów.

## Lifecycle filmów

Stan aktywnej sekcji wyznacza centralny resolver oparty na IntersectionObserver i pasie środka ekranu. Jedna funkcja serializuje wszystkie decyzje `play()`/`pause()`; każde żądanie ma rosnący token, więc zakończenie starej obietnicy `play()` nie może nadpisać nowszego stanu.

| Aktywna sekcja | Borealis | Australis |
| --- | --- | --- |
| 01 | ACTIVE / playing | COLD |
| 02 | paused / COOLING | WARM pod koniec sekcji |
| 03 | COLD lub paused | ACTIVE / playing |
| 04 | paused | paused / COOLING |
| document hidden | SUSPENDED | SUSPENDED |

Warm oznacza załadowane metadata/poster i ustawione źródło, nie playback. W steady state liczba grających filmów ma wynosić 0 lub 1.

`requestVideoFrameCallback()` i `getVideoPlaybackQuality()` są używane wyłącznie w trybie diagnostycznym. `MediaCapabilities.decodingInfo()` raportuje wsparcie, płynność i efektywność energetyczną bez user-agent sniffingu.

## Reduced motion i fallback

- `prefers-reduced-motion: reduce` zatrzymuje autoplay i pokazuje poster, ale użytkownik może uruchomić film przyciskiem z dostępną etykietą;
- wszystkie fakty pozostają w HTML;
- brak wsparcia video lub błąd sieci pozostawia pełnoekranowy poster i copy;
- animacje SVG używają transform/opacity i pauzują po ukryciu dokumentu.
