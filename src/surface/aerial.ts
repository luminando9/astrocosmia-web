import { PerspectiveCamera, Scene, Vector3, WebGLRenderer, Mesh, NoToneMapping, SRGBColorSpace } from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GlobeControls, TilesRenderer } from '3d-tiles-renderer/three';
import { GLTFExtensionsPlugin } from '3d-tiles-renderer/three/plugins';
import { GoogleCloudAuthPlugin } from '3d-tiles-renderer/core/plugins';
import { LRUCache, DownloadPriorityQueue, PriorityQueue } from '3d-tiles-renderer/core';
import { qualities, signedLongitude, finestVisible, imageryMaterial } from './aerial-quality';
import type { SurfacePoint } from './places/sky-position';

export function failure(message: string) {
  if (/429|402|quota|resource_exhausted/i.test(message)) return 'quota';
  if (/401|403|denied/i.test(message)) return 'denied';
  if (/memory|webgl/i.test(message)) return 'memory';
  return 'network';
}

export async function endpoint(token: string, signal: AbortSignal) {
  const response = await fetch('https://api.cesium.com/v1/assets/2275207/endpoint', {
    headers: { Authorization: 'Bearer ' + token }, signal, cache: 'no-store',
  });
  if (!response.ok) throw new Error(failure(String(response.status) + ' ' + await response.text()));
  const asset = await response.json();
  const root = new URL(asset.options.url);
  const apiToken = root.searchParams.get('key');
  if (root.origin !== 'https://tile.googleapis.com' || !apiToken) throw new Error('network');
  root.searchParams.delete('key');
  const credits: string[] = (asset.attributions ?? []).map(({ html }: { html: string }) => {
    const template = document.createElement('template');
    template.innerHTML = html;
    return template.content.textContent;
  });
  return { url: root.href, apiToken, credits };
}

export async function openAerial(page: HTMLElement, point: SurfacePoint, altitude: number, suspend: (value: boolean) => void) {
  const error = page.querySelector<HTMLElement>('#realistic-error')!;
  const token = import.meta.env.DEV && import.meta.env.PUBLIC_CESIUM_ION_TOKEN?.trim();
  if (!token) {
    suspend(false);
    error.textContent = error.dataset.missing!;
    return;
  }
  const dialog = page.querySelector<HTMLDialogElement>('#aerial')!;
  const form = dialog.querySelector('form')!;
  const lat = form.querySelector('input')!;
  const longitude = form.querySelectorAll('input')[1]!;
  const canvas = dialog.querySelector('canvas')!;
  const credits = dialog.querySelector('footer span')!;
  const quality = form.querySelector('select')!;
  const detail = form.querySelector('output')!;
  let level = 1;
  quality.value = '1';
  let changed = 0;
  let slow = 0;
  let reduced = false;
  const loading = form.querySelector('span')!;
  const controller = new AbortController();
  const { signal } = controller;
  const cleanup: (() => void)[] = [];
  function exit(reason?: string) {
    if (signal.aborted) return;
    controller.abort();
    dialog.close();
    suspend(false);
    if (reason) error.textContent = error.dataset[reason] ?? error.dataset.network!;
    for (const dispose of cleanup.reverse()) dispose();
    canvas.replaceWith(canvas.cloneNode());
  }
  dialog.querySelector('button')!.addEventListener('click', () => exit(), { signal });
  dialog.addEventListener('close', () => {
    // A queued close event can arrive after the dialog has already reopened.
    if (!dialog.open) exit();
  }, { signal });
  window.addEventListener('pagehide', () => exit(), { signal });
  canvas.addEventListener('webglcontextlost', () => exit('memory'), { signal });
  credits.textContent = '';
  loading.hidden = false;
  lat.value = point.latitude.toFixed(6);
  longitude.value = signedLongitude(point.longitude).toFixed(6);
  form.onsubmit = event => event.preventDefault();
  dialog.showModal();
  try {
    const asset = await endpoint(token, AbortSignal.any([signal, AbortSignal.timeout(20000)]));
    if (signal.aborted) return;
    const renderer = new WebGLRenderer({ canvas, powerPreference: 'low-power' });
    cleanup.push(() => {
      renderer.dispose();
      renderer.forceContextLoss();
    });
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = NoToneMapping;
    renderer.toneMappingExposure = 1;
    const scene = new Scene();
    const camera = new PerspectiveCamera(50, 1, 1, 1e7);
    const tiles = new TilesRenderer(asset.url);
    const draco = new DRACOLoader().setWorkerLimit(1);
    cleanup.push(() => draco.dispose(), () => tiles.dispose());
    tiles.fetchOptions = { signal };
    tiles.registerPlugin(new GoogleCloudAuthPlugin({ apiToken: asset.apiToken }));
    tiles.registerPlugin(new GLTFExtensionsPlugin({ dracoLoader: draco, metadata: false, autoDispose: false }));
    // The renderer shares queues and cache by default. Keep these limits local to this view.
    tiles.lruCache = Object.assign(new LRUCache(), {
      unloadPriorityCallback: tiles.lruCache.unloadPriorityCallback,
      minSize: 64, maxSize: 300, minBytesSize: 48 * 1024 ** 2, maxBytesSize: 128 * 1024 ** 2,
    });
    tiles.downloadQueue = Object.assign(new DownloadPriorityQueue(), {
      priorityCallback: tiles.downloadQueue.priorityCallback, maxJobsPerOrigin: 4,
    });
    tiles.parseQueue = Object.assign(new PriorityQueue(), {
      priorityCallback: tiles.parseQueue.priorityCallback, maxJobs: 1,
    });
    function applyQuality() {
      const config = qualities[level]!;
      tiles.lruCache.minBytesSize = config.bytes * .4 * 1024 ** 2;
      tiles.lruCache.maxBytesSize = config.bytes * 1024 ** 2;
      tiles.lruCache.maxSize = config.tiles;
      quality.value = String(level);
    }
    applyQuality();
    quality.addEventListener('change', () => {
      level = Number(quality.value);
      reduced = false;
      slow = 0;
      changed = performance.now();
      applyQuality();
      materials.forEach(list => list.forEach(material => {
        if (material.map) {
          material.map.anisotropy = Math.min(qualities[level]!.anisotropy, renderer.capabilities.getMaxAnisotropy());
          material.map.needsUpdate = true;
        }
      }));
    }, { signal });
    const materials = new Map<object, ReturnType<typeof imageryMaterial>[]>();
    tiles.addEventListener('load-model', ({ scene: model }) => {
      const replacements: ReturnType<typeof imageryMaterial>[] = [];
      model.traverse(object => {
        if (!(object instanceof Mesh)) return;
        const convert = (source: import('three').Material) => {
          const material = imageryMaterial(source, Math.min(qualities[level]!.anisotropy, renderer.capabilities.getMaxAnisotropy()));
          replacements.push(material);
          return material;
        };
        object.material = Array.isArray(object.material) ? object.material.map(convert) : convert(object.material);
      });
      materials.set(model, replacements);
    });
    tiles.addEventListener('dispose-model', ({ scene: model }) => {
      materials.get(model)?.forEach(material => material.dispose());
      materials.delete(model);
    });
    cleanup.push(() => {
      materials.forEach(list => list.forEach(material => material.dispose()));
      materials.clear();
    });
    tiles.addEventListener('load-error', ({ error }) => exit(failure(String(error))));
    scene.add(tiles.group);
    tiles.setCamera(camera);
    const controls = new GlobeControls(scene, camera, canvas);
    controls.setEllipsoid(tiles.ellipsoid, tiles.group);
    cleanup.push(() => controls.dispose());
    const previousPosition = new Vector3();
    const previousRotation = camera.quaternion.clone();
    function go(height: number) {
      const a = lat.valueAsNumber * Math.PI / 180;
      const b = longitude.valueAsNumber * Math.PI / 180;
      controls.minDistance = 25;
      controls.cameraRadius = 25;
      changed = performance.now();
      controls.resetState();
      tiles.ellipsoid.getCartographicToPosition(a, b, height, camera.position);
      camera.up.set(-Math.sin(a) * Math.cos(b), -Math.sin(a) * Math.sin(b), Math.cos(a));
      camera.lookAt(tiles.ellipsoid.getCartographicToPosition(a, b, 0, new Vector3()));
      camera.updateMatrixWorld();
    }
    go(altitude);
    form.onsubmit = event => {
      event.preventDefault();
      // Allow for mountain ranges when jumping to a place with unknown elevation.
      go(10000);
    };
    cleanup.push(() => { form.onsubmit = null; });
    const gl = renderer.getContext();
    let last = 0;
    let waiting = 0;
    function frame(time: number) {
      if (time - last < 33) return;
      try {
        const { clientWidth: w, clientHeight: h } = canvas;
        if (!w || !h) return;
        const config = qualities[level]!;
        const scale = Math.min(window.devicePixelRatio || 1, config.ratio, config.pixels / Math.max(w, h));
        const width = Math.floor(w * scale), height = Math.floor(h * scale);
        if (canvas.width !== width || canvas.height !== height) {
          renderer.setSize(width, height, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          tiles.setResolution(camera, width, height);
        }
        controls.update();
        const moved = camera.position.distanceToSquared(previousPosition) > .01 || camera.quaternion.angleTo(previousRotation) > .00001;
        if (moved) {
          changed = time;
        }
        previousPosition.copy(camera.position);
        previousRotation.copy(camera.quaternion);
        tiles.errorTarget = time - changed < 650 ? config.moving : config.error;
        camera.updateMatrixWorld();
        tiles.update();
        const finest = finestVisible(tiles.visibleTiles, tiles.loadProgress);
        const status = finest ? 'finest' : 'detail';
        detail.textContent = (reduced ? detail.dataset.reduced + ' · ' : '') + detail.dataset[status];
        if (!finest) {
          controls.minDistance = 25;
          controls.cameraRadius = 25;
        }
        if (finest) {
          // Geometric error is a conservative proxy, not a measurement of texture resolution.
          const pivot = new Vector3();
          controls.getPivotPoint(pivot);
          const distance = pivot.distanceTo(camera.position);
          const error = Math.max(...[...tiles.visibleTiles].map(tile => tile.geometricError));
          const focal = height / (2 * Math.tan(camera.fov * Math.PI / 360));
          const limit = Math.max(25, Math.min(distance, error * focal / config.error));
          controls.minDistance = limit;
          controls.cameraRadius = limit;
        }
        const elapsed = last ? time - last : 33;
        slow = elapsed > 70 ? slow + elapsed : Math.max(0, slow - elapsed);
        if (level > 0 && (slow > 2500 || tiles.lruCache.cachedBytes > config.bytes * 1024 ** 2 * .92)) {
          level--;
          reduced = true;
          slow = 0;
          applyQuality();
        }
        renderer.render(scene, camera);
        if (gl.isContextLost() || gl.getError() === gl.OUT_OF_MEMORY) return exit('memory');
        const text = [...asset.credits, ...tiles.getAttributions().map(item => item.value)].join(' · ');
        if (credits.textContent !== text) credits.textContent = text;
        loading.hidden = tiles.visibleTiles.size > 0;
        waiting = loading.hidden ? 0 : waiting + (last ? time - last : 0);
        last = time;
        if (waiting > 30000) exit('network');
      } catch (e) {
        exit(failure(String(e)));
      }
    }
    function visibility() {
      last = 0;
      tiles.downloadQueue.maxJobsPerOrigin = document.hidden ? 0 : 4;
      tiles.parseQueue.maxJobs = document.hidden ? 0 : 1;
      if (!document.hidden) {
        tiles.downloadQueue.originQueues.forEach(queue => queue.scheduleJobRun());
        tiles.parseQueue.scheduleJobRun();
      }
      renderer.setAnimationLoop(document.hidden ? null : frame);
    }
    document.addEventListener('visibilitychange', visibility, { signal });
    cleanup.push(() => renderer.setAnimationLoop(null));
    visibility();
  } catch (e) {
    exit(failure(String(e)));
  }
}
