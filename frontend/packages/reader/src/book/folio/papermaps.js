// The paper itself: each type's sheet as the mill made it, fibre by fibre (tools/textures/paper.py), kept as one grey
// picture of heights. The graphics chip turns that into the maps the pages read (bookmats.js), once, when a type is
// first wanted:
//   near    the fibres, a 6.4 cm square: which way the surface tilts (RG), how high it stands (B)
//   far     what is broader than a millimetre, 20.5 cm: its tilt (RG), how thick the pulp lies (B), flecks (A: 1 none)
//   cockle  the slow waves a sheet dries into, 19 cm: their tilt (RG)
// What was written on before paper, and by whom paper wasn't left white (tools/blender/skins.py), has two pictures: a finer
// one of its height, and one of its colour (`skin`).
// What age and hands do to it is in years.js.

import * as THREE from 'three';
import { folioAsset } from './assets.js';
import { Years } from './years.js';

export const NEAR_CM = 6.4;
export const FAR_CM = 20.5;

const VERT = 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }';
const NEAR = `uniform highp sampler2D src;
uniform vec2 k;
uniform float left;
float h(ivec2 p) { return texelFetch(src, ivec2((p.x + 1024) % 1024 + int(left), (p.y + 1024) % 1024), 0).r; }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec2 s = vec2(h(p + ivec2(1, 0)) - h(p - ivec2(1, 0)), h(p + ivec2(0, 1)) - h(p - ivec2(0, 1)));
  gl_FragColor = vec4(0.5 + s * k.x, h(p), 1.0);
}`;
const FAR = `uniform highp sampler2D src;
uniform vec2 k;
uniform float size;
float at(ivec2 p, int x) { return texelFetch(src, ivec2((p.x + 512) % 512 + x, (p.y + 512) % 512 + 1024), 0).r; }
vec3 sheet(ivec2 p) {
  return vec3(0.5 + k.y * vec2(at(p + ivec2(1, 0), 0) - at(p - ivec2(1, 0), 0), at(p + ivec2(0, 1), 0) - at(p - ivec2(0, 1), 0)), at(p, 512));
}
void main() {
  if (size < 600.0) {
    gl_FragColor = vec4(sheet(ivec2(gl_FragCoord.xy)), 1.0);
    return;
  }
  vec2 q = gl_FragCoord.xy * 0.5 - 0.5;
  ivec2 i = ivec2(floor(q));
  vec2 f = q - vec2(i);
  vec3 s = mix(mix(sheet(i), sheet(i + ivec2(1, 0)), f.x), mix(sheet(i + ivec2(0, 1)), sheet(i + ivec2(1, 1)), f.x), f.y);
  gl_FragColor = vec4(s, texelFetch(src, ivec2(gl_FragCoord.xy) + ivec2(1024, 0), 0).r);
}`;
// (a skin's: 2048 x 2048 of height, beside it the near one and, under that, how much light gets through)
const SKIN = `uniform highp sampler2D src;
uniform vec2 k;
float h(ivec2 p) { return texelFetch(src, ivec2((p.x + 2048) % 2048, (p.y + 2048) % 2048), 0).r; }
float thick(ivec2 p) { return texelFetch(src, ivec2((p.x + 1024) % 1024 + 2048, (p.y + 1024) % 1024 + 1024), 0).r; }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec2 q = gl_FragCoord.xy * 0.5 - 0.5;
  ivec2 i = ivec2(floor(q));
  vec2 f = q - vec2(i);
  float t = mix(mix(thick(i), thick(i + ivec2(1, 0)), f.x), mix(thick(i + ivec2(0, 1)), thick(i + ivec2(1, 1)), f.x), f.y);
  gl_FragColor = vec4(0.5 + k.y * vec2(h(p + ivec2(1, 0)) - h(p - ivec2(1, 0)), h(p + ivec2(0, 1)) - h(p - ivec2(0, 1))), t, 1.0);
}`;
// waves of several lengths, their crests mostly along the grain (up the page)
const COCKLE = `float r(vec2 p, vec2 n) { p = mod(p, n); return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float wave(vec2 u, vec2 n, float s) {
  vec2 p = u * n, i = floor(p), f = p - i;
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  i += s;
  return mix(mix(r(i, n), r(i + vec2(1.0, 0.0), n), f.x), mix(r(i + vec2(0.0, 1.0), n), r(i + vec2(1.0), n), f.x), f.y);
}
float h(vec2 u) { return wave(u, vec2(6.0, 3.0), 11.0) + 0.42 * wave(u, vec2(13.0, 7.0), 41.0) + 0.16 * wave(u, vec2(29.0, 17.0), 87.0) + 0.05 * wave(u, vec2(61.0, 43.0), 5.0); }
void main() {
  vec2 u = gl_FragCoord.xy / 256.0;
  const float e = 1.0 / 256.0;
  vec2 s = vec2(h(u + vec2(e, 0.0)) - h(u - vec2(e, 0.0)), h(u + vec2(0.0, e)) - h(u - vec2(0.0, e))) / (2.0 * e);
  gl_FragColor = vec4(0.5 + s * 0.021, 1.0, 0.0); // (B, A: a whole edge, no creases, as years.js has them)
}`;

export class PaperMaps {
  /** changed: called when the paper on screen has changed. slopes(type): what one step of a picture's value is (paper.js). */
  constructor(renderer, { aniso = 4, changed = () => {}, relief }) {
    this.renderer = renderer;
    this.changed = changed;
    this.relief = relief;
    const map = (n) => {
      const t = new THREE.WebGLRenderTarget(n, n, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: Math.min(4, aniso) });
      t.texture.generateMipmaps = true;
      return t;
    };
    this.near = map(1024);
    this.far = map(512);
    this.cockle = map(256);
    this.pictures = new Map(); // the last few types' pictures, decoded
    this.skin = { value: null }; // the colour of a skin, a texture
    this.type = null; // what the maps hold
    this.want = 'wove';
    this.cam = new THREE.Camera();
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;
    this.years = new Years(this);
    this.blank();
  }

  /** A type's picture. Offline, a type never fetched before shows book wove for now, and is tried again next time. */
  picture(type) {
    let p = this.pictures.get(type);
    this.pictures.delete(type);
    p ||= (async () => {
      const load = async (name) => {
        const img = new Image();
        img.src = await folioAsset(`assets/paper/${name}.webp`);
        await img.decode();
        return img;
      };
      if (!this.relief(type).mean) return load(type);
      const [img, skin] = await Promise.all([load(type), load(type + '-skin')]);
      img.skin = skin;
      return img;
    })();
    this.pictures.set(type, p);
    for (const old of [...this.pictures.keys()]) if (this.pictures.size > 3) this.pictures.delete(old);
    return p.catch((e) => {
      this.pictures.delete(type);
      if (type === 'wove') throw e;
      return null;
    });
  }

  /** Fetch a type's picture ahead of need (a book chosen on the shelf). */
  prepare(type = 'wove') {
    this.picture(type).catch(() => {});
  }

  /** Put a type's paper on the pages: as soon as its picture is there. */
  async use(type = 'wove') {
    this.want = type;
    if (this.type === type) return;
    try {
      const own = await this.picture(type);
      if (this.want === type) this.make(own ? type : 'wove', own || (await this.picture('wove')));
    } catch {
      /* (no picture: the pages stay smooth) */
    }
  }

  /** The graphics were reset: what was drawn is gone. */
  restore() {
    const type = this.type;
    this.type = null;
    this.blank();
    this.years.restore();
    if (type) this.use(this.want);
  }

  /** Smooth paper, until there is a picture. */
  blank() {
    const plain = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: 'void main() { gl_FragColor = vec4(0.5, 0.5, 0.5, 1.0); }', depthTest: false, depthWrite: false });
    this.draw(plain, this.near);
    this.draw(plain, this.far);
    plain.dispose();
    this.pass(COCKLE, {}, this.cockle);
  }

  make(type, img) {
    const src = new THREE.Texture(img);
    src.flipY = false;
    src.generateMipmaps = false;
    src.minFilter = src.magFilter = THREE.NearestFilter;
    src.needsUpdate = true;
    const r = this.relief(type);
    // (full value of a tilt: 4.2 of its standard deviations)
    const k = new THREE.Vector2((0.5 * r.near) / (125 * 4.2 * r.slopeNear), (0.5 * r.far) / (800.8 * 4.2 * r.slopeFar));
    if (this.skin.value) this.skin.value.dispose();
    this.skin.value = null;
    if (img.skin) {
      k.y = (0.5 * r.far) / (200.2 * 4.2 * r.slopeFar);
      const t = (this.skin.value = new THREE.Texture(img.skin));
      t.flipY = false;
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = this.near.texture.anisotropy;
      t.needsUpdate = true;
    }
    const n = img.skin ? 2048 : r.flecks ? 1024 : 512;
    if (this.far.width !== n) this.far.setSize(n, n);
    this.pass(NEAR, { src: { value: src }, k: { value: k }, left: { value: img.skin ? 2048 : 0 } }, this.near);
    this.pass(img.skin ? SKIN : FAR, { src: { value: src }, k: { value: k }, size: { value: n } }, this.far);
    src.dispose();
    this.type = type;
    this.changed();
  }

  pass(fragmentShader, uniforms, target) {
    const m = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
    this.draw(m, target);
    m.dispose();
  }

  draw(material, target) {
    this.quad.material = material;
    const was = this.renderer.getRenderTarget();
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.quad, this.cam);
    this.renderer.setRenderTarget(was);
  }
}
