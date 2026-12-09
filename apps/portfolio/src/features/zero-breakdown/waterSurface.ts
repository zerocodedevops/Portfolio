import { Camera, Color, Mesh, PlaneGeometry, Scene, ShaderMaterial, Vector2, Vector4, WebGLRenderer } from 'three';

const rippleCount = 8;
const lifetime = 1.65;

const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = `
  uniform vec2 uAspect;
  uniform vec3 uColor;
  uniform float uTime;
  uniform vec4 uDrops[${rippleCount}];
  varying vec2 vUv;

  void main() {
    float slope = 0.0;
    vec2 light = normalize(vec2(-0.65, 0.8));

    for (int i = 0; i < ${rippleCount}; i++) {
      vec4 drop = uDrops[i];
      float age = uTime - drop.z;
      if (drop.w == 0.0 || age < 0.0 || age >= ${lifetime}) continue;

      vec2 offset = (vUv - drop.xy) * uAspect;
      float distance = length(offset);
      float front = distance - age * 0.51;
      float band = exp(-front * front * 170.0);
      float fade = smoothstep(0.0, 0.1, age) * pow(1.0 - age / ${lifetime}, 1.7);
      float direction = dot(offset / max(distance, 0.001), light);
      slope += sin(front * 142.0) * band * fade * direction * drop.w;
    }

    float highlight = smoothstep(-0.12, 0.38, slope);
    vec3 tint = mix(uColor * vec3(0.23, 0.46, 0.61), mix(uColor, vec3(1.0), 0.77), highlight);
    float opacity = min(abs(slope) * mix(0.43, 0.7, highlight), 0.38);
    gl_FragColor = vec4(tint, opacity);
    #include <colorspace_fragment>
  }
`;

export function createWaterSurface(surface: HTMLDivElement, color: string) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
  const geometry = new PlaneGeometry(2, 2);
  const scene = new Scene();
  const camera = new Camera();
  const drops = Array.from({ length: rippleCount }, () => new Vector4());
  const uniforms = {
    uDrops: { value: drops },
    uTime: { value: 0 },
    uAspect: { value: new Vector2() },
    uColor: { value: new Color(color) },
  };
  const material = new ShaderMaterial({
    uniforms, vertexShader, fragmentShader, transparent: true, depthTest: false, depthWrite: false,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  scene.add(mesh);

  const canvas = renderer.domElement;
  surface.append(canvas);
  let slot = 0;
  let frame = 0;
  let lastDropAt = 0;
  const origin = performance.now();

  function resize() {
    const width = Math.max(1, surface.clientWidth);
    const height = Math.max(1, surface.clientHeight);
    const shortSide = Math.min(width, height);
    const scale = Math.min(1, Math.sqrt(900_000 / (width * height)));
    uniforms.uAspect.value.set(width / shortSide, height / shortSide);
    renderer.setSize(Math.round(width * scale), Math.round(height * scale), false);
  }

  function render(now: number) {
    const time = (now - origin) / 1000;
    uniforms.uTime.value = time;
    renderer.render(scene, camera);
    frame = time - lastDropAt < lifetime ? requestAnimationFrame(render) : 0;
  }

  const observer = new ResizeObserver(resize);
  observer.observe(surface);
  resize();

  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    drops.forEach((drop) => { drop.w = 0; });
    renderer.clear();
  }

  return {
    canvas,
    drop(x: number, y: number, strength: number) {
      const { left, top, width, height } = surface.getBoundingClientRect();
      if (!width || !height) return;
      lastDropAt = (performance.now() - origin) / 1000;
      drops[slot].set((x - left) / width, 1 - (y - top) / height, lastDropAt, strength);
      slot = (slot + 1) % rippleCount;
      if (!frame) frame = requestAnimationFrame(render);
    },
    clear,
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
