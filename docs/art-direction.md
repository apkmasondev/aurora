# Art direction — DWA NIEBA

## Naming

Rozważone nazwy:

1. **DWA NIEBA** — prosta, pamiętliwa i bezpośrednio wspiera finał.
2. **Bieguny światła** — poprawna, ale zbyt opisowa.
3. **Owal** — naukowo ciekawa, lecz zbyt hermetyczna.
4. **Jedna gwiazda** — mocne hasło, słabsza nazwa całego doświadczenia.
5. **Aurora / Dwa nieba** — czytelna, ale generyczne „Aurora” nie powinno dominować.

Wybrano **DWA NIEBA**. „Aurora Borealis” i „Aurora Australis” pozostają nazwami rozdziałów. Finał: **„Dwa nieba. Jedna gwiazda.”** Copy domykające: **„Jedna gwiazda potrafi zapalić dwa końce świata.”**

## Znak

Znak jest jedną ciągłą linią tworzącą dwa lustrzane owale po obu stronach środka. Zielona i różowa połowa odpowiadają dwóm obserwowanym kadrom, a złoty punkt w centrum oznacza jedno źródło energii. To nie planeta z orbitą i nie generyczna gwiazda.

- [Znak SVG](design/assets/brand-mark.svg)
- Favicon korzysta z tego samego znaku bez wordmarku.

## Typografia

- Display: **Newsreader Variable** — miękka, optyczna antykwa z polskimi znakami; buduje monumentalność bez estetyki „sci-fi”.
- UI i tekst: **Manrope Variable** — neutralna, bardzo czytelna w małych rozmiarach.
- Maksymalnie dwie rodziny i ograniczona liczba osi/wag.
- Wielkie tytuły mają ciasny tracking, krótkie linie i nie są animowane tym samym fade-upem w każdej sekcji.

## Paleta

| Token | Kolor | Źródło znaczenia |
| --- | --- | --- |
| night-950 | `#050D14` | ciemne niebo |
| night-900 | `#07131C` | tło sekcji naukowych |
| polar-50 | `#ECFFF9` | światło / typografia |
| oxygen-green | `#60F2B1` | zielona emisja tlenu |
| oxygen-red | `#FF5D82` | czerwona emisja tlenu |
| nitrogen-blue | `#789DFF` | niebieska emisja azotu |
| nitrogen-pink | `#FF73BC` | różowa emisja azotu |
| solar-gold | `#FFD36A` | energia Słońca |

Kolor nie jest ozdobnym „AI glow”. Każde kolorowe światło oznacza konkretną emisję albo energię słoneczną.

## Kompozycje

- Sekcja 01: film pełnoekranowy; tytuł w lewym dolnym polu, które zachowuje horyzont i kurtyny.
- Sekcja 02: jedna wertykalna oś wysokości, cztery węzły gazu i jedna kurtyna zmieniająca stan. Zero kart i zakładek.
- Sekcja 03: lustrzany rytm kompozycji — copy po prawej, czerwono-fioletowy kadr, inny horyzont.
- Sekcja 04: Słońce częściowo poza kadrem, Ziemia w centrum pola, oba owale widoczne jednocześnie, monumentalne copy po lewej i cichy finał u dołu.

Assety:

- [Wysokość–gaz–barwa](design/assets/emission-atmosphere.svg)
- [Słońce–magnetosfera–dwa owale](design/assets/sun-earth-system.svg)

## Mockupy

Desktop:

- [01 Borealis](design/section-01-borealis-desktop.jpg)
- [02 Kolor zorzy](design/section-02-color-desktop.jpg)
- [03 Australis](design/section-03-australis-desktop.jpg)
- [04 Dwa bieguny](design/section-04-system-desktop.jpg)

Mobile:

- [01 Borealis portrait](design/section-01-borealis-mobile.jpg)
- [02 Kolor zorzy portrait](design/section-02-color-mobile.jpg)

## Krytyka przed implementacją

Pierwsza iteracja została odrzucona częściowo, ponieważ:

- tytuły sekcji 2 i 3 wychodziły poza realny viewport;
- opis aktywnego koloru nie był zakotwiczony przy assetcie;
- mobilny eksport nie odpowiadał realnej proporcji telefonu;
- końcowe hasło konkurowało z diagramem zamiast domykać go w pustej dolnej części.

Po korekcie copy mieści się w safe zones, section 2 zachowuje jeden czytelny gest, a finał prowadzi wzrok kolejno od Słońca przez pole do obu owali i hasła.

Świadomie odrzucono WebGL: SVG ma mały DOM, jest precyzyjne, ostre i wystarcza do pokazania mechanizmu. Odrzucono również particles, sztuczne gwiazdy, dashboardowe etykiety, glass cards i obowiązkowy scroll snap.
