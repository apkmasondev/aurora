import { setTimeout as delay } from 'node:timers/promises';

const port = process.env.CDP_PORT ?? '9222';
const pages = await fetch(`http://127.0.0.1:${port}/json/list`).then((response) => response.json());
const page = pages.find((item) => item.type === 'page' && item.title.startsWith('Dwa Nieba'));
if (!page) throw new Error('Nie znaleziono otwartej strony Dwa Nieba w Chrome Android.');

const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});

let commandId = 0;
const pending = new Map();
socket.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  const handler = pending.get(message.id);
  if (!handler) return;
  pending.delete(message.id);
  if (message.error) handler.reject(new Error(message.error.message));
  else handler.resolve(message.result);
});

const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++commandId;
  pending.set(id, { resolve, reject });
  socket.send(JSON.stringify({ id, method, params }));
});

const evaluate = async (expression) => {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result.value;
};

const go = async (hash, settle = 1150) => {
  await evaluate(`location.hash = '${hash}'`);
  await delay(settle);
  return evaluate(`({
    hash: location.hash,
    header: document.querySelector('.chapter-label')?.textContent?.trim(),
    videos: window.__AURORA_DIAGNOSTICS__?.() ?? []
  })`);
};

const assertState = (state, expectedPlaying) => {
  const playing = state.videos.filter((video) => video.playing).map((video) => video.id);
  if (playing.length > 1) throw new Error(`${state.hash}: jednocześnie grają ${playing.join(', ')}`);
  if (expectedPlaying && playing[0] !== expectedPlaying) throw new Error(`${state.hash}: gra ${playing[0] ?? 'nic'}, oczekiwano ${expectedPlaying}`);
  if (!expectedPlaying && playing.length) throw new Error(`${state.hash}: film powinien być zatrzymany`);
};

await send('Runtime.enable');

if (process.argv.includes('--throttle')) {
  await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: 187500,
    uploadThroughput: 93750,
    connectionType: 'cellular4g',
  });
  await send('Page.enable');
  await send('Page.reload', { ignoreCache: true });
  await delay(7000);
  const state = await evaluate(`({
    hash: location.hash,
    videos: [...document.querySelectorAll('video')].map(video => ({
      id: video.dataset.video,
      poster: video.poster,
      readyState: video.readyState,
      networkState: video.networkState,
      playing: !video.paused && !video.ended
    }))
  })`);
  if (state.videos.some((video) => !video.poster)) throw new Error('Brak postera podczas testu 4G.');
  if (state.videos.filter((video) => video.playing).length > 1) throw new Error('Dwa filmy grają podczas testu 4G.');
  console.log(JSON.stringify({ result: '4G fallback OK', ...state }, null, 2));
  await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1, connectionType: 'none' });
  await send('Network.setCacheDisabled', { cacheDisabled: false });
} else if (process.argv.includes('--inspect')) {
  console.log(JSON.stringify(await evaluate(`({
    visibility: document.visibilityState,
    hash: location.hash,
    videos: window.__AURORA_DIAGNOSTICS__?.() ?? []
  })`), null, 2));
} else {
  const sequence = [];
  for (const [hash, expected] of [['#borealis', 'borealis'], ['#kolor', null], ['#australis', 'australis'], ['#bieguny', null], ['#australis', 'australis'], ['#kolor', null], ['#borealis', 'borealis']]) {
    const state = await go(hash);
    assertState(state, expected);
    sequence.push(state);
  }

  await go('#kolor');
  const colorInteraction = await evaluate(`(() => {
    document.querySelector('[data-color="red"]')?.click();
    return {
      emission: document.querySelector('.emission-stage')?.dataset.emission,
      checked: document.querySelector('[data-color="red"]')?.getAttribute('aria-checked'),
      fact: document.querySelector('.fact-index')?.textContent?.trim()
    };
  })()`);
  if (colorInteraction.emission !== 'red' || colorInteraction.checked !== 'true') throw new Error('Interakcja koloru nie zmieniła aktywnej warstwy.');

  await go('#bieguny');
  const systemInteraction = await evaluate(`(() => {
    document.querySelector('.focus-control [data-focus="south"]')?.click();
    const slider = document.querySelector('.energy-control input');
    slider.value = '3';
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    return {
      focus: document.querySelector('.system-stage')?.dataset.focus,
      energy: document.querySelector('.system-stage')?.style.getPropertyValue('--energy'),
      fact: document.querySelector('.system-fact')?.textContent?.trim()
    };
  })()`);
  if (systemInteraction.focus !== 'south' || systemInteraction.energy !== '.9') throw new Error('Interakcja systemu nie zmieniła bieguna i energii.');

await evaluate(`location.hash='#borealis'; setTimeout(() => location.hash='#bieguny', 20); setTimeout(() => location.hash='#australis', 40); true`);
await delay(1500);
const race = await evaluate(`({hash: location.hash, videos: window.__AURORA_DIAGNOSTICS__?.() ?? []})`);
assertState(race, 'australis');

await delay(2600);
const playback = await evaluate(`window.__AURORA_DIAGNOSTICS__?.() ?? []`);
const active = playback.find((video) => video.id === 'australis');
const dropRatio = active?.totalFrames ? active.droppedFrames / active.totalFrames : 0;
if (dropRatio > 0.03) throw new Error(`Dropped frames ${(dropRatio * 100).toFixed(2)}% > 3%`);

  console.log(JSON.stringify({
    result: 'Android smoke OK',
    transitions: sequence.map(({ hash, header, videos }) => ({ hash, header, playing: videos.filter((video) => video.playing).map((video) => video.id) })),
    race: { hash: race.hash, playing: race.videos.filter((video) => video.playing).map((video) => video.id) },
    playback,
    dropRatio,
    interactions: { color: colorInteraction, system: systemInteraction },
  }, null, 2));
}

socket.close();
