import { useEffect, useRef } from 'react';
import {
  BufferAttribute, BufferGeometry, DirectionalLight, Group, HemisphereLight,
  Mesh, MeshStandardMaterial, OrthographicCamera, PCFShadowMap,
  Scene, SphereGeometry, WebGLRenderer,
} from 'three';

function ceramic(color: number) {
  const material = new MeshStandardMaterial({ color, roughness: .81, metalness: .04 });
  // Fine, surface-locked mineral speckles. Screen-space noise would shimmer as it turns.
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 stonePos;\n' + shader.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nstonePos = position;');
    shader.fragmentShader = 'varying vec3 stonePos;\n' + shader.fragmentShader
      .replace('#include <color_fragment>', `
        #include <color_fragment>
        vec3 p = fract(floor(stonePos * 165.) * .1031);
        p += dot(p, p.yzx + 33.33);
        float grain = fract((p.x + p.y) * p.z);
        diffuseColor.rgb *= .83 + .32 * grain - .51 * step(.92, grain);
        float radius = length(stonePos);
        if (radius > .7) diffuseColor.rgb *= mix(.24, 1., smoothstep(.77, .85, radius));
      `);
  };
  return material;
}

export default function ProjectOrb() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    mount.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new OrthographicCamera(-1, 1, 1, -1, .1, 12);
    camera.position.z = 4;
    const sun = new DirectionalLight(0xfff8ed, 2.65);
    sun.position.set(-3, 4, 3);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -1, right: 1, top: 1, bottom: -1, near: 3, far: 8 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.normalBias = .004;
    sun.shadow.radius = 4;
    const edge = new DirectionalLight(0xb6c8ff, 2.2);
    edge.position.set(4, 2, -3);
    scene.add(sun, edge, new HemisphereLight(0xd2dbff, 0x32354b, .74));

    const object = new Group();
    const core = new Mesh(new SphereGeometry(.55, 64, 40), ceramic(0x8993ac));
    const shell = new Mesh(new BufferGeometry(), ceramic(0xb1bdd5));
    core.castShadow = shell.castShadow = true;
    core.receiveShadow = shell.receiveShadow = true;
    object.add(core, shell);
    scene.add(object);

    let visible = false;
    let ready = false;
    let elapsed = 0;
    let lastFrame = 0;
    let offset = 0;
    const measure = () => {
      const rect = mount.getBoundingClientRect();
      offset = Math.max(-1, Math.min(1, (.5 * (innerHeight - rect.height) - rect.top) / innerHeight));
    };
    const draw = (now: number) => {
      if (lastFrame) elapsed += Math.min(50, now - lastFrame) / 1000;
      lastFrame = now;
      object.position.y = .028 * Math.sin(elapsed * .8);
      shell.rotation.set(.4 + offset * .7, elapsed * .21 + offset * 1.14, -.36 + elapsed * .07);
      core.rotation.y = -elapsed * .1;
      renderer.render(scene, camera);
      if (!mount.dataset.orbReady) mount.dataset.orbReady = 'true';
    };
    const animate = () => {
      lastFrame = 0;
      renderer.setAnimationLoop(visible && ready ? draw : null);
    };
    const resize = new ResizeObserver(() => {
      const width = mount.clientWidth, height = mount.clientHeight;
      if (!width || !height) return;
      camera.right = width / height;
      camera.left = -camera.right;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      measure();
    });
    resize.observe(mount);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        measure();
        window.addEventListener('scroll', measure, { passive: true });
      } else window.removeEventListener('scroll', measure);
      animate();
    });
    visibility.observe(mount);

    const worker = new Worker(new URL('./orbSurface.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => {
      worker.terminate();
      shell.geometry.setAttribute('position', new BufferAttribute(data.positions, 3));
      shell.geometry.setAttribute('normal', new BufferAttribute(data.normals, 3));
      ready = true;
      animate();
    };
    return () => {
      worker.terminate();
      visibility.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll', measure);
      renderer.setAnimationLoop(null);
      core.geometry.dispose();
      core.material.dispose();
      shell.geometry.dispose();
      shell.material.dispose();
      sun.shadow.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      delete mount.dataset.orbReady;
    };
  }, []);

  return <div className="project-orb-canvas" ref={mountRef} />;
}
