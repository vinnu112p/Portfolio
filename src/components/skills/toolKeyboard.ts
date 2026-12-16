import {
  BufferGeometry, Color, DirectionalLight, Float32BufferAttribute, Group, HemisphereLight,
  Mesh, MeshStandardMaterial, PerspectiveCamera, Scene, WebGLRenderer,
} from 'three';

// Join rounded rectangular cross sections from the bottom to the top of a part.
// Varying the outline and height gives the cap its skirt, bevel and shallow dish.
type Ring = [width: number, height: number, radius: number, z: number, shade: number];

function shell(rings: Ring[]) {
  const vertices: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const steps = 8;
  const count = 4 * (steps + 1);
  rings.forEach(([width, height, radius, z, shade], row) => {
    for (let corner = 0; corner < 4; corner++) {
      for (let i = 0; i <= steps; i++) {
        const angle = (corner + i / steps) * Math.PI / 2;
        vertices.push(
          (corner === 0 || corner === 3 ? 1 : -1) * (width / 2 - radius) + radius * Math.cos(angle),
          (corner < 2 ? 1 : -1) * (height / 2 - radius) + radius * Math.sin(angle), z,
        );
        colors.push(shade, shade, shade);
      }
    }
    if (row === 0) return;
    const start = row * count;
    for (let j = 0; j < count; j++) {
      const a = start + j;
      const b = start + (j + 1) % count;
      indices.push(a - count, b - count, a, b - count, b, a);
    }
  });
  const top = (rings.length - 1) * count;
  for (let i = 1; i < count - 1; i++) indices.push(top, top + i, top + i + 1);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function keycap(extra: number) {
  return shell([
    [.968 + extra, .966, .105, -.028, .14],
    [.966 + extra, .964, .105, .027, .32],
    [.843 + extra, .835, .115, .275, .69],
    [.829 + extra, .82, .116, .306, .9],
    [.798 + extra, .79, .115, .327, 1.06],
    [.746 + extra, .74, .105, .332, 1],
    [.646 + extra, .634, .102, .324, .97],
    [.31 + extra, .32, .075, .306, .89],
  ]);
}

export function mountKeyboard(host: HTMLElement) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  const scene = new Scene();
  const camera = new PerspectiveCamera(25, 1, .1, 40);
  const board = new Group();
  scene.add(board, new HemisphereLight(0xe6ebff, 0xa19b91, .95));
  const softbox = new DirectionalLight(0xfffaf3, 2.75);
  softbox.position.set(-3, 5, 6);
  const edge = new DirectionalLight(0xd1e1ff, 1.8);
  edge.position.set(4, -1, 1.6);
  scene.add(softbox, edge);

  const frame = shell([
    [5.33, 3.33, .24, -.405, .24],
    [5.45, 3.45, .29, -.36, .52],
    [5.48, 3.48, .3, -.31, .56],
    [5.48, 3.48, .3, -.24, .66],
    [5.45, 3.45, .29, -.225, .08],
    [5.45, 3.45, .29, -.21, .08],
    [5.48, 3.48, .3, -.19, 1.06],
    [5.48, 3.48, .3, -.036, .88],
    [5.466, 3.466, .29, -.012, 1.35],
    [5.42, 3.42, .28, .003, 1.12],
    [5.18, 3.18, .2, .003, .88],
    [5.12, 3.12, .17, -.025, .46],
    [5.08, 3.08, .16, -.08, .04],
  ]);
  const casing = new MeshStandardMaterial({color: 0x525354, roughness: .46, metalness: .36, vertexColors: true});
  board.add(new Mesh(frame, casing));
  const regular = keycap(0);
  const space = keycap(1);
  const targets = [0x383a3c, 0x484a4c, 0x28292a].map(color => new Color(color));
  const buttons = Array.from(host.querySelectorAll<HTMLButtonElement>('.tool-key'));
  const switches = buttons.map((button, index) => {
    const material = new MeshStandardMaterial({ roughness: .58, vertexColors: true });
    const mesh = new Mesh(index === 11 ? space : regular, material);
    const x = index < 10 ? index % 5 - 2 : [-2, -.5, 1, 2][index - 10];
    mesh.position.set(x, index < 10 ? 1 - Math.floor(index / 5) : -1, 0);
    board.add(mesh);
    const base = targets[index >= 10 ? 2 : index % 5 === 4 ? 1 : 0];
    material.color.copy(base);
    return { mesh, button, base };
  });

  // The idle float is composited in CSS. Only render when the model changes.
  let frameId = 0;
  let lastTime = 0;
  let active = -1;
  let pressed = -1;
  let reduced = false;
  const accent = new Color();
  const draw = (time: number) => {
    frameId = 0;
    const dt = Math.min(40, time - lastTime);
    lastTime = time;
    let moving = false;
    switches.forEach(({ mesh, button }, index) => {
      const target = index === pressed ? -.17 : index === active ? .075 : 0;
      const delta = target - mesh.position.z;
      if (delta === 0) return;
      if (reduced || Math.abs(delta) < .001) mesh.position.z = target;
      else {
        mesh.position.z += delta * (1 - Math.exp(-dt / (index === pressed ? 22 : 52)));
        moving = true;
      }
      button.style.setProperty('--travel', mesh.position.z.toFixed(4));
    });
    renderer.render(scene, camera);
    if (moving) frameId = requestAnimationFrame(draw);
  };
  const invalidate = () => {
    if (!frameId) frameId = requestAnimationFrame(draw);
  };
  const resize = () => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    const compact = width <= 475;
    const distance = compact ? 22 : 10.8;
    const unit = width / (compact ? 5.74 : 6);
    camera.position.z = distance;
    camera.aspect = width / height;
    camera.fov = 2 * Math.atan(height / (2 * unit * distance)) * 180 / Math.PI;
    camera.updateProjectionMatrix();
    board.rotation.set(compact ? -.395 : -.59, compact ? .108 : .24, -.018, 'ZXY');
    board.position.set(compact ? .08 : .21, compact ? -.24 : -.02, 0);

    // Use the same camera and key spacing for the native HTML controls.
    // CSS has a downwards Y axis, so invert pitch, roll and Y translation.
    const { x, y, z } = board.rotation;
    host.style.setProperty('--unit', unit + 'px');
    host.style.setProperty('--projection', [
      `perspective(${distance * unit}px)`,
      `translate(${board.position.x * unit}px, ${-board.position.y * unit}px)`,
      `rotateZ(${-z}rad) rotateX(${-x}rad) rotateY(${y}rad)`,
      `translateZ(${.318 * unit}px)`,
    ].join(' '));
    renderer.setDrawingBufferSize(width, height, Math.min(window.devicePixelRatio, 1.75));
    invalidate();
  };
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  host.prepend(canvas);
  const lost = () => { delete host.dataset.rendered; };
  const restored = () => { resize(); host.dataset.rendered = 'true'; };
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', restored);
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  restored();
  return {
    update(selected: number, down: number, color: string, staticMotion: boolean) {
      active = selected;
      pressed = down;
      reduced = staticMotion;
      accent.set(color);
      switches.forEach(({ mesh, base }, index) => {
        mesh.material.color.copy(index === active ? accent : base);
      });
      invalidate();
    },
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(frameId);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
      canvas.remove();
      lost();
      switches.forEach(({ mesh }) => mesh.material.dispose());
      regular.dispose();
      space.dispose();
      frame.dispose();
      casing.dispose();
      renderer.dispose();
    },
  };
}
