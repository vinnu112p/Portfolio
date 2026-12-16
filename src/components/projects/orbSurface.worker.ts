import { MeshBasicMaterial } from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';

// Cut a warped gyroid through a hollow sphere. The rounded intersection gives
// each opening a continuous lip and an inner face, even at a grazing angle.
const size = 100;
const surface = new MarchingCubes(size, new MeshBasicMaterial(), false, false, 110000);
surface.isolation = 0;
surface.field.fill(-1);

for (let k = 0; k < size; k++) {
  const z = 2 * k / size - 1;
  for (let j = 0; j < size; j++) {
    const y = 2 * j / size - 1;
    for (let i = 0; i < size; i++) {
      const x = 2 * i / size - 1;
      const radius = Math.sqrt(x*x + y*y + z*z);
      if (radius < .65 || radius > .96) continue;
      const u = x / radius, v = y / radius, w = z / radius;
      const a = 8 * u + 2.5 * Math.sin(3 * v + w);
      const b = 11 * v + 2 * Math.sin(4 * w - u);
      const c = 9 * w + 2.5 * Math.sin(3 * u + v);
      const wave = Math.sin(a)*Math.cos(b) + Math.sin(b)*Math.cos(c) + Math.sin(c)*Math.cos(a);
      const thickness = .04 + .009 * Math.cos(a + c);
      const shell = thickness - Math.abs(radius - .815 - .023 * Math.sin(b - u));
      const openings = (.71 + .26 * Math.sin(a*.62 + c*.4) - Math.abs(wave + .26 * Math.cos(c + a))) * .092;
      const blend = Math.max(.05 - Math.abs(shell - openings), 0);
      surface.field[i + size * (j + size * k)] = Math.min(shell, openings) - blend * blend / .2;
    }
  }
}
surface.update();
const positions = surface.positionArray.slice(0, surface.count * 3);
const normals = surface.normalArray.slice(0, surface.count * 3);
self.postMessage({ positions, normals }, { transfer: [positions.buffer, normals.buffer] });
