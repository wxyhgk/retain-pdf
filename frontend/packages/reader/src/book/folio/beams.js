// The patch of light a window throws, as it is this moment: leaves moving in front of the sun, rain running down the
// glass. The layers are worked out ahead (tools/textures/light.py), each blurred as the sun's own disc blurs a thing at
// its distance; here the graphics chip moves them and puts them together, a small picture a few times a second.

import * as THREE from 'three';
import { folioAsset } from './assets.js'; // RetainPDF 改：图从打包器来
import { roomLight } from './roomlight.js';

const VERT = 'varying vec2 u;\nvoid main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const NOISE = 'float n(float x) { float i = floor(x); float f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(fract(sin(i * 12.99) * 437.58), fract(sin((i + 1.0) * 12.99) * 437.58), f) - 0.5; }';
const FRAG = {
  sun: `uniform sampler2D map;
uniform float t;
uniform float live;
uniform float flip;
varying vec2 u;
${NOISE}
vec2 turn(vec2 p, vec2 o, float a) { vec2 d = p - o; float c = cos(a); float s = sin(a); return o + vec2(c * d.x - s * d.y, s * d.x + c * d.y); }
void main() {
  vec2 p = vec2(flip > 0.0 ? 1.0 - u.x : u.x, u.y);
  // a twig swings about where it grows from; its leaves tremble a little on their stalks; the breeze comes and goes
  float gust = live * (0.75 + 1.1 * n(t * 0.11 + 70.0));
  vec2 shiver = gust * 0.0035 * vec2(sin(t * 2.3 + p.y * 17.0) + sin(t * 1.1 + p.x * 9.0), sin(t * 1.9 + p.x * 15.0));
  vec2 a = turn(p, vec2(-0.02, 0.86), gust * (0.11 * n(t * 0.46) + 0.022 * sin(t * 1.35))) + shiver;
  vec2 b = turn(p, vec2(1.04, 0.48), gust * (0.12 * n(t * 0.39 + 20.0) + 0.02 * sin(t * 1.15 + 2.0))) + shiver.yx;
  vec2 c = p + gust * (vec2(n(t * 0.28 + 30.0), n(t * 0.24 + 50.0)) * 0.05 + 0.006 * vec2(sin(t * 1.1 + p.y * 7.0), sin(t * 0.9 + p.x * 6.0)));
  float twigs = texture2D(map, clamp(a, 0.003, 0.997)).g * texture2D(map, clamp(b, 0.003, 0.997)).b;
  float tree = texture2D(map, clamp(c, 0.003, 0.997)).a;
  gl_FragColor = vec4(vec3(texture2D(map, p).r * twigs * mix(1.0, tree, 0.5)), 1.0);
}`,
  rain: `uniform sampler2D map;
uniform float t;
uniform float live;
uniform float flip;
varying vec2 u;
${NOISE}
void main() {
  vec2 p = vec2(flip > 0.0 ? 1.0 - u.x : u.x, u.y);
  float drops = texture2D(map, p).g - 0.5;
  // the threads keep more or less to their ways down the pane, what runs in them doesn't
  vec2 near = vec2(p.x + 0.006 * sin(p.y * 11.0 + t * 0.5), p.y * 0.8 + t * 0.045);
  vec2 far = vec2(p.x * 0.9 + 0.31 + 0.008 * sin(p.y * 7.0 - t * 0.37), p.y * 0.7 + t * 0.028);
  float run = 1.05 * (texture2D(map, near).b - 0.5) + 0.8 * (texture2D(map, far).a - 0.5);
  gl_FragColor = vec4(vec3(texture2D(map, p).r * clamp(0.78 + min(1.2, live) * (0.42 * drops + run), 0.0, 1.0)), 1.0);
}`,
};

export class Beams {
  constructor(app) {
    this.app = app;
    this.layers = {}; // light id → its layers' texture, or 'loading'
    this.target = new THREE.WebGLRenderTarget(512, 512, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.cam = new THREE.Camera();
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;
    this.mats = {};
    this.shown = '';
    roomLight.beamT.value = this.target.texture;
  }

  /** Bring the pattern up to date for this light (just before a frame is drawn). */
  render(renderer, light) {
    const map = this.layers[light.id];
    if (!map) this.load(renderer, light.id);
    if (!map || map === 'loading') return;
    const live = light.lively;
    const now = `${light.id}${light.side}${live > 0.01 ? Math.floor(light.time * 16) : live}`;
    if (now === this.shown) return;
    this.shown = now;
    const m = (this.mats[light.id] ||= new THREE.ShaderMaterial({ uniforms: { map: { value: map }, t: { value: 0 }, live: { value: 1 }, flip: { value: -1 } }, vertexShader: VERT, fragmentShader: FRAG[light.id], depthTest: false, depthWrite: false }));
    m.uniforms.t.value = light.time;
    m.uniforms.live.value = live;
    m.uniforms.flip.value = light.side;
    this.draw(renderer, m, this.target);
  }

  /** The graphics were reset: what was drawn is gone. */
  restore() {
    this.layers = {};
    for (const m of Object.values(this.mats)) m.dispose();
    this.mats = {};
    this.shown = '';
  }

  draw(renderer, material, target) {
    this.quad.material = material;
    const was = renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    renderer.render(this.quad, this.cam);
    renderer.setRenderTarget(was);
  }

  /** The four layers come as one grey picture, one under the other: into one texture's four channels. */
  async load(renderer, id) {
    this.layers[id] = 'loading';
    const src = await new THREE.TextureLoader().loadAsync(await folioAsset(`assets/light/${id}.webp`)).catch(() => null);
    if (!src) return; // (no light through it, then: the room's own is left)
    src.minFilter = src.magFilter = THREE.NearestFilter;
    src.generateMipmaps = false;
    const n = src.image.width;
    const to = new THREE.WebGLRenderTarget(n, n, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
    const m = new THREE.ShaderMaterial({
      uniforms: { src: { value: src } },
      vertexShader: VERT,
      fragmentShader: 'uniform sampler2D src;\nvarying vec2 u;\nfloat at(float k) { return texture2D(src, vec2(u.x, (3.0 - k + u.y) / 4.0)).r; }\nvoid main() { gl_FragColor = vec4(at(0.0), at(1.0), at(2.0), at(3.0)); }',
      depthTest: false,
      depthWrite: false,
    });
    this.draw(renderer, m, to);
    m.dispose();
    src.dispose();
    this.layers[id] = to.texture;
    this.app.invalidate();
  }
}
