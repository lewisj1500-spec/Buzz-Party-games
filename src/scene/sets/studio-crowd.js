// The studio audience: photographed models (tools/blender/studio_people.py) on cards, one draw call, back rows first. They sit in the dark and clap with their hands, not with light sticks.
import * as T from '../vendor/three.js';
import { dice } from './studio-geo.js';
import { FILM, FOCUS } from './studio-room.js';
const pic = (f) => new Promise((ok) => new T.TextureLoader().load(`assets/models/${f}.webp`, (t) => { t.anisotropy = 4; t.userData.shared = true; ok(t); }, undefined, () => ok(null)));
/** seats: [[x, floor y, z]] */
export async function crowd(seats, U, low) {
  const [people, crew] = await Promise.all([pic('studio-audience'), pic('studio-crew')]), root = new T.Group(), rnd = dice(77), cards = []; if (!people) return { root, face() {}, count: 0 };
  const list = seats.map((s) => ({ s, d: Math.hypot(s[0], s[2] - 9) })).filter(() => rnd() > 0.06).sort((a, b) => b.d - a.d), n = list.length, g = new T.PlaneGeometry(1.2, 1.6), who = new Float32Array(n * 4); g.translate(0, 1.1, 0); g.userData.shared = true;
  const m = new T.InstancedMesh(g, new T.ShaderMaterial({ uniforms: Object.assign({ uMap: { value: people } }, U), transparent: true, depthWrite: false, vertexShader: `attribute vec4 aWho; uniform float uT, uClap, uUp, uGasp, uLaugh; varying vec2 v; varying float l; varying vec3 p;
    void main(){ vec4 c = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float k = length(instanceMatrix[0].xyz), h = position.y - 0.75, r = aWho.y, ph = aWho.z * 6.2832; vec3 f = normalize(vec3(cameraPosition.x - c.x, 0.0, cameraPosition.z - c.z)), rt = vec3(f.z, 0.0, -f.x);
      float pose = 0.0, clap = step(aWho.z * 0.95, uClap * 1.05 - 0.05), rate = 2.1 + r * 1.1; if (clap > 0.5) pose = fract(uT * rate + aWho.z * 7.0) < 0.5 ? 1.0 : 2.0; if (uUp > 0.5 + 0.5 * r && aWho.z > 0.62) pose = 3.0;
      float sway = sin(uT * (0.35 + 0.25 * r) + ph) * 0.02 + sin(uT * 0.9 + ph * 3.0) * 0.006 + uGasp * 0.05 * (aWho.z - 0.3) + uLaugh * 0.022 * sin(uT * (7.0 + 2.0 * r) + ph);
      vec3 w = c.xyz + rt * (position.x + sway * max(h, 0.0)) * k + vec3(0.0, (position.y - uGasp * 0.03 * max(h, 0.0) + clap * 0.006 * sin(uT * rate * 6.2832 + ph)) * k, 0.0) + f * (0.02 + 0.10 * uGasp * max(h, 0.0)); p = c.xyz;
      vec2 q = uv; if (aWho.w > 0.5) q.x = 1.0 - q.x; q = mix(vec2(0.012), vec2(0.988), q); v = vec2((q.x + aWho.x) / 10.0, (q.y + 3.0 - pose) / 4.0); l = 0.62 + 0.55 * r; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: `uniform sampler2D uMap; uniform float uCrowd; varying vec2 v; varying float l; varying vec3 p; ${FOCUS} ${FILM} void main(){ vec4 t = texture2D(uMap, v); if (t.a < 0.02) discard; vec3 c = pow(t.rgb, vec3(2.2)); c = pow(c, vec3(1.18)) * vec3(1.0, 0.88, 0.76); gl_FragColor = vec4(film(c * l * 0.95 * uCrowd * foc(p)), t.a); }` }), n);
  const M = new T.Matrix4(); list.forEach(({ s }, i) => { const k = 0.97 + rnd() * 0.07; m.setMatrixAt(i, M.makeScale(k, k, k).setPosition(s[0] + (rnd() - 0.5) * 0.08, s[1], s[2])); who.set([(i * 7 + Math.floor(rnd() * 4)) % 10, rnd(), rnd(), s[0] > 0 ? 1 : 0], i * 4); }); g.setAttribute('aWho', new T.InstancedBufferAttribute(who, 4)); m.frustumCulled = false; m.renderOrder = 3; root.add(m);
  // two cameras on their pedestals, with the people who drive them, at the edges of the light
  if (crew) for (const s of [-1, 1]) { const c = new T.Mesh(new T.PlaneGeometry(2.3, 2.3), new T.MeshBasicMaterial({ map: crew, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, fog: false })); crew.colorSpace = T.SRGBColorSpace; c.geometry.userData.shared = true; c.position.set(s * 4.95, 0.98, -2.2); c.scale.x = -s; c.renderOrder = 4; cards.push(c); root.add(c); }
  return { root, count: n, /** cards turn to the lens; k = how much light there is */ face(cam, k) { for (const c of cards) { c.rotation.y = Math.atan2(cam.x - c.position.x, cam.z - c.position.z); c.material.color.setScalar(k); } } };
}
