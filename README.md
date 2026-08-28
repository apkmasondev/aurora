# DWA NIEBA

Czterorozdziałowe doświadczenie o Aurora Borealis i Aurora Australis: dwa pełnoekranowe, bezdźwięczne filmy oraz dwa interaktywne diagramy wyjaśniające kolor emisji i wspólny system Słońce–magnetosfera–atmosfera.

Publiczny język projektu to polski. Implementacja używa Vite, TypeScriptu, CSS i SVG bez frameworka, WebGL, service workera i scroll hijackingu.

## Uruchomienie

Wymagany jest Node `24.20.0` zapisany w `.nvmrc`.

```bash
npm ci
npm run dev
```

Kontrola kompletna:

```bash
npm run quality
```

Skrypt `quality` uruchamia lint, typecheck, testy, build oraz kontrolę artefaktów i mediów. `verify:media` wymaga `ffprobe` w `PATH` albo zmiennej `FFPROBE_PATH`.

## Architektura

- `index.html` — semantyczne cztery rozdziały, metadata i inline SVG diagramów;
- `src/main.ts` — resolver aktywnego rozdziału, interakcje i dostępność;
- `src/video-lifecycle.ts` — stany `cold`, `warm`, `active`, `cooling`, `suspended`, ochrona przed spóźnionym `play()`;
- `src/data.ts` — jedna konfiguracja faktów i stanów interaktywnych;
- `public/media` — dwa finalne MP4 H.264 i dwa postery WebP;
- `scripts/android-smoke.mjs` — test Chrome Android przez lokalny protokół diagnostyczny;
- `scripts/verify-dist.mjs` i `scripts/verify-media.mjs` — bramki wydania.

Aktywny rozdział jest rozstrzygany przez wąski pas środka viewportu w `IntersectionObserver`. Sekcje 2 i 4 zawsze zatrzymują oba filmy. `visibilitychange` zawiesza dekodery w tle, a powrót uruchamia wyłącznie film aktualnej sekcji. Przy `prefers-reduced-motion` filmy zastępują dopasowane postery.

## Media pipeline

Źródła zostały najpierw zbadane i naprawione offline. Finalny wybór to H.264 High, CRF 18, preset slow, GOP 72, 1280×720, 24 fps, yuv420p, BT.709, MP4 faststart i zero ścieżek audio.

Pipeline można odtworzyć w PowerShell:

```powershell
.\scripts\encode-media.ps1 -Ffmpeg 'C:\ścieżka\do\ffmpeg.exe'
```

Szczegóły: [audyt mediów](docs/media-audit.md) i [benchmark](docs/media-benchmark.md).

## GitHub Pages

Workflow `.github/workflows/pages.yml` wykonuje:

```text
checkout → Node z .nvmrc → npm ci → lint → typecheck → test → build
→ verify dist → verify media → upload artifact → deploy Pages
```

Repozytorium musi mieć włączone **Settings → Pages → Source: GitHub Actions**. Vite używa relatywnej bazy `./`, więc build działa także pod ścieżką repozytorium Pages.

## Dokumentacja

- [Art direction](docs/art-direction.md)
- [Specyfikacja interakcji](docs/interaction-spec.md)
- [Raport wydajności](docs/performance-report.md)
- [Źródła naukowe](docs/sources.md)
- [Audyt wydania](docs/release-audit.md)
