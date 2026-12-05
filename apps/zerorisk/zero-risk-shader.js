(function scheduleRiskShader() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const initialize = () => {
  const canvas = document.getElementById('shader-canvas-ANIMATION_2');

  // Sync the WebGL drawing-buffer size with the CSS-driven layout size.
  // This fires on initial layout and whenever the element is resized.
  function syncSize() {
    const w = canvas.clientWidth  || 1280;
    const h = canvas.clientHeight || 720;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width  = w;
      canvas.height = h;
    }
  }
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(syncSize).observe(canvas);
  }
  syncSize();

  const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
  if (!gl) return;
  const vs = `attribute vec2 a_position;
varying vec2 v_texCoord;
void main() {
  v_texCoord = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;
  const fs = `precision highp float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;
varying vec2 v_texCoord;

// Simplex-style organic noise for subtle dark luxury wave
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187,  // (3.0-sqrt(3.0))/6.0
                      0.366025403784439,  // 0.5*(sqrt(3.0)-1.0)
                     -0.577350269189626,  // -1.0 + 2.0 * C.x
                      0.024390243902439); // 1.0 / 41.0
  vec2 i  = floor(v + dot(v, C.yy) );
  vec2 x0 = v -   i + dot(i, C.xx);
  vec2 i1;
  i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
        + i.x + vec3(0.0, i1.x, 1.0 ));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
  m = m*m ;
  m = m*m ;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  vec2 mouseNorm = u_mouse.xy / u_resolution.xy;
  
  float t = u_time * 0.12;
  vec2 p = uv * 2.2 - vec2(1.1);
  p.x *= u_resolution.x / u_resolution.y;

  // Multi-layered fluid silk motion
  float n1 = snoise(p * 1.2 + vec2(t * 0.4, -t * 0.3));
  float n2 = snoise(p * 2.5 - vec2(t * 0.5, t * 0.2) + n1 * 0.45);
  float n3 = snoise(p * 4.0 + vec2(n2 * 0.6, t * 0.25));

  // Mouse interactive distortion
  float dMouse = length(uv - mouseNorm);
  float mouseInfluence = smoothstep(0.4, 0.0, dMouse) * 0.25;

  float wave = smoothstep(-0.4, 0.8, n2 + n3 * 0.5 + mouseInfluence);
  
  // Luxury Palette: Deep Obsidian, Graphite, Velvet Champagne Gold
  vec3 colDeepNavy = vec3(0.039, 0.055, 0.078); // #0a0e14
  vec3 colAnthracite = vec3(0.075, 0.098, 0.133); // #131922
  vec3 colGoldWarm = vec3(0.831, 0.686, 0.216); // #d4af37
  vec3 colGoldGlow = vec3(0.965, 0.851, 0.498); // #f6d97f
  
  // Base dark gradient
  vec3 bg = mix(colDeepNavy, colAnthracite, uv.y * 0.8 + n1 * 0.15);
  
  // Golden atmospheric highlights
  float goldVein = pow(smoothstep(0.2, 0.7, n2), 3.5) * 0.32;
  float goldVeinFine = pow(smoothstep(0.45, 0.85, n3), 5.0) * 0.45;
  
  vec3 finalColor = bg + (colGoldWarm * goldVein) + (colGoldGlow * goldVeinFine);
  
  // Subtle vignette
  float vignette = smoothstep(1.5, 0.3, length(uv - 0.5) * 1.2);
  finalColor *= vignette;

  gl_FragColor = vec4(finalColor, 1.0);
}`;
  function cs(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, cs(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, cs(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(prog, 'a_position');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uRes = gl.getUniformLocation(prog, 'u_resolution');
  const uMouse = gl.getUniformLocation(prog, 'u_mouse');

  // u_mouse is in pixel coordinates matching u_resolution (ShaderToy convention).
  // Shaders that need normalized coords should use: u_mouse / u_resolution.
  let mouse = { x: canvas.width / 2, y: canvas.height / 2 };
  window.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width && rect.height) {
      const nx = (event.clientX - rect.left) / rect.width;
      const ny = 1.0 - (event.clientY - rect.top) / rect.height;
      mouse.x = nx * canvas.width;
      mouse.y = ny * canvas.height;
    }
  });

  function render(t) {
    if (typeof ResizeObserver === 'undefined') syncSize();
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (uTime) gl.uniform1f(uTime, t * 0.001);
    if (uRes) gl.uniform2f(uRes, canvas.width, canvas.height);
    if (uMouse) gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(render);
  }
  render(0);
  };
  let lcpQuietTimer = 0;
  let fallbackTimer = 0;
  let started = false;

  const startWhenIdle = () => {
    if (started) return;
    started = true;
    window.clearTimeout(fallbackTimer);
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(initialize, { timeout: 3000 });
    } else {
      window.setTimeout(initialize, 1500);
    }
  };

  // WebGL shader compilation is a long main-thread task on slower phones.
  // Wait until the LCP candidate has stopped changing before scheduling it.
  try {
    const observer = new PerformanceObserver((list) => {
      if (list.getEntries().length === 0) return;
      window.clearTimeout(lcpQuietTimer);
      lcpQuietTimer = window.setTimeout(() => {
        observer.disconnect();
        startWhenIdle();
      }, 750);
    });
    observer.observe({ type: "largest-contentful-paint", buffered: true });
    fallbackTimer = window.setTimeout(() => {
      observer.disconnect();
      startWhenIdle();
    }, 4000);
  } catch {
    window.setTimeout(startWhenIdle, 4000);
  }
})();
