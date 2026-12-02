// biome-ignore-all lint/correctness/useHookAtTopLevel: WebGLRenderingContext.useProgram is a WebGL API, not a React hook.
import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

interface FBO {
	texture: WebGLTexture;
	fbo: WebGLFramebuffer;
	width: number;
	height: number;
	attach: (id: number) => number;
}

interface DoubleFBO {
	width: number;
	height: number;
	read: FBO;
	write: FBO;
	swap: () => void;
}

export function LusionFluidCanvas() {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const prefersReducedMotion = useReducedMotion() ?? false;

	useEffect(() => {
		if (prefersReducedMotion) return;
		const canvas = canvasRef.current;
		if (!canvas) return;

		const gl = canvas.getContext("webgl2", {
			alpha: true,
			depth: false,
			stencil: false,
			antialias: false,
			preserveDrawingBuffer: false,
		});
		if (!gl) return;

		gl.getExtension("EXT_color_buffer_float");
		const supportLinear = Boolean(gl.getExtension("OES_texture_float_linear"));

		const SIM_RES = 128;
		const DYE_RES = 512;
		const DENSITY_DISSIPATION = 0.965;
		const VELOCITY_DISSIPATION = 0.98;
		const PRESSURE_ITERATIONS = 16;
		const CURL = 24;
		const SPLAT_RADIUS = 0.0009;

		const compileShader = (type: number, source: string) => {
			const shader = gl.createShader(type);
			if (!shader) return null;
			gl.shaderSource(shader, source);
			gl.compileShader(shader);
			return shader;
		};

		const createProgram = (vsSource: string, fsSource: string) => {
			const program = gl.createProgram();
			const vs = compileShader(gl.VERTEX_SHADER, vsSource);
			const fs = compileShader(gl.FRAGMENT_SHADER, fsSource);
			if (!program || !vs || !fs) return null;
			gl.attachShader(program, vs);
			gl.attachShader(program, fs);
			gl.linkProgram(program);
			const uniforms: Record<string, WebGLUniformLocation | null> = {};
			const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
			for (let i = 0; i < count; i++) {
				const info = gl.getActiveUniform(program, i);
				if (info)
					uniforms[info.name] = gl.getUniformLocation(program, info.name);
			}
			return { program, uniforms };
		};

		const baseVS = `#version 300 es
			in vec2 aPosition;
			out vec2 vUv;
			out vec2 vL;
			out vec2 vR;
			out vec2 vT;
			out vec2 vB;
			uniform vec2 texelSize;
			void main () {
				vUv = aPosition * 0.5 + 0.5;
				vL = vUv - vec2(texelSize.x, 0.0);
				vR = vUv + vec2(texelSize.x, 0.0);
				vT = vUv + vec2(0.0, texelSize.y);
				vB = vUv - vec2(0.0, texelSize.y);
				gl_Position = vec4(aPosition, 0.0, 1.0);
			}`;

		const splatFS = `#version 300 es
			precision highp float;
			in vec2 vUv;
			out vec4 fragColor;
			uniform sampler2D uTarget;
			uniform float aspectRatio;
			uniform vec3 color;
			uniform vec2 point;
			uniform float radius;
			void main () {
				vec2 p = vUv - point.xy;
				p.x *= aspectRatio;
				vec3 splat = exp(-dot(p, p) / radius) * color;
				vec3 base = texture(uTarget, vUv).xyz;
				fragColor = vec4(base + splat, 1.0);
			}`;

		const advectionFS = `#version 300 es
			precision highp float;
			in vec2 vUv;
			out vec4 fragColor;
			uniform sampler2D uVelocity;
			uniform sampler2D uSource;
			uniform vec2 texelSize;
			uniform float dt;
			uniform float dissipation;
			void main () {
				vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * texelSize;
				fragColor = dissipation * texture(uSource, coord);
			}`;

		const divergenceFS = `#version 300 es
			precision highp float;
			in vec2 vUv;
			in vec2 vL;
			in vec2 vR;
			in vec2 vT;
			in vec2 vB;
			out vec4 fragColor;
			uniform sampler2D uVelocity;
			void main () {
				float L = texture(uVelocity, vL).x;
				float R = texture(uVelocity, vR).x;
				float T = texture(uVelocity, vT).y;
				float B = texture(uVelocity, vB).y;
				float div = 0.5 * (R - L + T - B);
				fragColor = vec4(div, 0.0, 0.0, 1.0);
			}`;

		const curlFS = `#version 300 es
			precision highp float;
			in vec2 vUv;
			in vec2 vL;
			in vec2 vR;
			in vec2 vT;
			in vec2 vB;
			out vec4 fragColor;
			uniform sampler2D uVelocity;
			void main () {
				float L = texture(uVelocity, vL).y;
				float R = texture(uVelocity, vR).y;
				float T = texture(uVelocity, vT).x;
				float B = texture(uVelocity, vB).x;
				float vorticity = R - L - T + B;
				fragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
			}`;

		const vorticityFS = `#version 300 es
			precision highp float;
			in vec2 vUv;
			in vec2 vL;
			in vec2 vR;
			in vec2 vT;
			in vec2 vB;
			out vec4 fragColor;
			uniform sampler2D uVelocity;
			uniform sampler2D uCurl;
			uniform float curl;
			uniform float dt;
			void main () {
				float L = texture(uCurl, vL).x;
				float R = texture(uCurl, vR).x;
				float T = texture(uCurl, vT).x;
				float B = texture(uCurl, vB).x;
				float C = texture(uCurl, vUv).x;
				vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
				force /= length(force) + 0.0001;
				force *= curl * C;
				force.y *= -1.0;
				vec2 vel = texture(uVelocity, vUv).xy + force * dt;
				fragColor = vec4(clamp(vel, -1000.0, 1000.0), 0.0, 1.0);
			}`;

		const pressureFS = `#version 300 es
			precision highp float;
			in vec2 vUv;
			in vec2 vL;
			in vec2 vR;
			in vec2 vT;
			in vec2 vB;
			out vec4 fragColor;
			uniform sampler2D uPressure;
			uniform sampler2D uDivergence;
			void main () {
				float L = texture(uPressure, vL).x;
				float R = texture(uPressure, vR).x;
				float T = texture(uPressure, vT).x;
				float B = texture(uPressure, vB).x;
				float div = texture(uDivergence, vUv).x;
				float pressure = (L + R + B + T - div) * 0.25;
				fragColor = vec4(pressure, 0.0, 0.0, 1.0);
			}`;

		const gradientSubtractFS = `#version 300 es
			precision highp float;
			in vec2 vUv;
			in vec2 vL;
			in vec2 vR;
			in vec2 vT;
			in vec2 vB;
			out vec4 fragColor;
			uniform sampler2D uPressure;
			uniform sampler2D uVelocity;
			void main () {
				float L = texture(uPressure, vL).x;
				float R = texture(uPressure, vR).x;
				float T = texture(uPressure, vT).x;
				float B = texture(uPressure, vB).x;
				vec2 vel = texture(uVelocity, vUv).xy - vec2(R - L, T - B);
				fragColor = vec4(vel, 0.0, 1.0);
			}`;

		const displayFS = `#version 300 es
			precision highp float;
			in vec2 vUv;
			out vec4 fragColor;
			uniform sampler2D uTexture;
			void main () {
				vec3 c = texture(uTexture, vUv).rgb;
				float a = clamp(max(c.r, max(c.g, c.b)) * 0.65, 0.0, 0.42);
				fragColor = vec4(c, a);
			}`;

		const splatProg = createProgram(baseVS, splatFS);
		const advectProg = createProgram(baseVS, advectionFS);
		const divProg = createProgram(baseVS, divergenceFS);
		const curlProg = createProgram(baseVS, curlFS);
		const vortProg = createProgram(baseVS, vorticityFS);
		const pressProg = createProgram(baseVS, pressureFS);
		const gradProg = createProgram(baseVS, gradientSubtractFS);
		const dispProg = createProgram(baseVS, displayFS);
		if (
			!splatProg ||
			!advectProg ||
			!divProg ||
			!curlProg ||
			!vortProg ||
			!pressProg ||
			!gradProg ||
			!dispProg
		) {
			return;
		}

		const quadBuf = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
		gl.bufferData(
			gl.ARRAY_BUFFER,
			new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]),
			gl.STATIC_DRAW,
		);
		gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
		gl.enableVertexAttribArray(0);

		const blit = (target: FBO | null) => {
			if (target) {
				gl.viewport(0, 0, target.width, target.height);
				gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
			} else {
				gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
				gl.bindFramebuffer(gl.FRAMEBUFFER, null);
			}
			gl.drawArrays(gl.TRIANGLE_FAN, 0, 4);
		};

		const releaseFBO = (buffer: FBO) => {
			gl.deleteFramebuffer(buffer.fbo);
			gl.deleteTexture(buffer.texture);
		};
		const releaseDoubleFBO = (buffer: DoubleFBO) => {
			releaseFBO(buffer.read);
			releaseFBO(buffer.write);
		};

		const createFBO = (
			w: number,
			h: number,
			internalFormat: number,
			format: number,
			type: number,
			param: number,
		): FBO | null => {
			gl.activeTexture(gl.TEXTURE0);
			const texture = gl.createTexture();
			if (!texture) return null;
			gl.bindTexture(gl.TEXTURE_2D, texture);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, param);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, param);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
			gl.texImage2D(
				gl.TEXTURE_2D,
				0,
				internalFormat,
				w,
				h,
				0,
				format,
				type,
				null,
			);

			const fbo = gl.createFramebuffer();
			if (!fbo) {
				gl.deleteTexture(texture);
				return null;
			}
			gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
			gl.framebufferTexture2D(
				gl.FRAMEBUFFER,
				gl.COLOR_ATTACHMENT0,
				gl.TEXTURE_2D,
				texture,
				0,
			);
			gl.viewport(0, 0, w, h);
			gl.clear(gl.COLOR_BUFFER_BIT);

			return {
				texture,
				fbo,
				width: w,
				height: h,
				attach(id: number) {
					gl.activeTexture(gl.TEXTURE0 + id);
					gl.bindTexture(gl.TEXTURE_2D, texture);
					return id;
				},
			};
		};

		const createDoubleFBO = (
			w: number,
			h: number,
			internalFormat: number,
			format: number,
			type: number,
			param: number,
		): DoubleFBO | null => {
			const initialRead = createFBO(w, h, internalFormat, format, type, param);
			if (!initialRead) return null;
			const initialWrite = createFBO(w, h, internalFormat, format, type, param);
			if (!initialWrite) {
				releaseFBO(initialRead);
				return null;
			}
			let fbo1 = initialRead;
			let fbo2 = initialWrite;
			return {
				width: w,
				height: h,
				get read() {
					return fbo1;
				},
				get write() {
					return fbo2;
				},
				swap() {
					[fbo1, fbo2] = [fbo2, fbo1];
				},
			};
		};

		const filter = supportLinear ? gl.LINEAR : gl.NEAREST;
		const dye = createDoubleFBO(
			DYE_RES,
			DYE_RES,
			gl.RGBA16F,
			gl.RGBA,
			gl.HALF_FLOAT,
			filter,
		);
		const velocity = createDoubleFBO(
			SIM_RES,
			SIM_RES,
			gl.RG16F,
			gl.RG,
			gl.HALF_FLOAT,
			filter,
		);
		const divergence = createFBO(
			SIM_RES,
			SIM_RES,
			gl.R16F,
			gl.RED,
			gl.HALF_FLOAT,
			gl.NEAREST,
		);
		const curl = createFBO(
			SIM_RES,
			SIM_RES,
			gl.R16F,
			gl.RED,
			gl.HALF_FLOAT,
			gl.NEAREST,
		);
		const pressure = createDoubleFBO(
			SIM_RES,
			SIM_RES,
			gl.R16F,
			gl.RED,
			gl.HALF_FLOAT,
			gl.NEAREST,
		);
		if (!dye || !velocity || !divergence || !curl || !pressure) {
			if (dye) releaseDoubleFBO(dye);
			if (velocity) releaseDoubleFBO(velocity);
			if (divergence) releaseFBO(divergence);
			if (curl) releaseFBO(curl);
			if (pressure) releaseDoubleFBO(pressure);
			return;
		}

		const splat = (
			x: number,
			y: number,
			dx: number,
			dy: number,
			color: [number, number, number],
		) => {
			gl.useProgram(splatProg.program);
			gl.uniform1i(splatProg.uniforms.uTarget, velocity.read.attach(0));
			gl.uniform1f(
				splatProg.uniforms.aspectRatio,
				canvas.width / canvas.height,
			);
			gl.uniform2f(splatProg.uniforms.point, x, y);
			gl.uniform3f(splatProg.uniforms.color, dx, dy, 0.0);
			gl.uniform1f(splatProg.uniforms.radius, SPLAT_RADIUS);
			blit(velocity.write);
			velocity.swap();

			gl.uniform1i(splatProg.uniforms.uTarget, dye.read.attach(0));
			gl.uniform3f(splatProg.uniforms.color, color[0], color[1], color[2]);
			blit(dye.write);
			dye.swap();
		};

		const resize = () => {
			const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
			canvas.width = Math.floor(window.innerWidth * dpr);
			canvas.height = Math.floor(window.innerHeight * dpr);
		};
		resize();
		window.addEventListener("resize", resize);

		let lastX = 0.5;
		let lastY = 0.5;
		const palette: Array<[number, number, number]> = [
			[0.0, 0.35, 0.72],
			[0.0, 0.58, 0.82],
			[0.08, 0.28, 0.75],
		];
		let colorIdx = 0;

		const onPointerMove = (e: PointerEvent) => {
			const x = e.clientX / window.innerWidth;
			const y = 1.0 - e.clientY / window.innerHeight;
			const dx = (x - lastX) * 520;
			const dy = (y - lastY) * 520;
			lastX = x;
			lastY = y;
			if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
				colorIdx = (colorIdx + 1) % palette.length;
				splat(x, y, dx, dy, palette[colorIdx]);
			}
		};

		window.addEventListener("pointermove", onPointerMove, { passive: true });

		// Splat inicial para que sea visible desde el primer instante
		splat(0.5, 0.5, 120, 80, palette[0]);

		let rafId = 0;
		let lastTime = performance.now();

		const step = (now: number) => {
			const dt = Math.min((now - lastTime) / 1000, 0.016);
			lastTime = now;

			gl.disable(gl.BLEND);
			gl.useProgram(curlProg.program);
			gl.uniform2f(curlProg.uniforms.texelSize, 1 / SIM_RES, 1 / SIM_RES);
			gl.uniform1i(curlProg.uniforms.uVelocity, velocity.read.attach(0));
			blit(curl);

			gl.useProgram(vortProg.program);
			gl.uniform2f(vortProg.uniforms.texelSize, 1 / SIM_RES, 1 / SIM_RES);
			gl.uniform1i(vortProg.uniforms.uVelocity, velocity.read.attach(0));
			gl.uniform1i(vortProg.uniforms.uCurl, curl.attach(1));
			gl.uniform1f(vortProg.uniforms.curl, CURL);
			gl.uniform1f(vortProg.uniforms.dt, dt);
			blit(velocity.write);
			velocity.swap();

			gl.useProgram(divProg.program);
			gl.uniform2f(divProg.uniforms.texelSize, 1 / SIM_RES, 1 / SIM_RES);
			gl.uniform1i(divProg.uniforms.uVelocity, velocity.read.attach(0));
			blit(divergence);

			gl.useProgram(pressProg.program);
			gl.uniform2f(pressProg.uniforms.texelSize, 1 / SIM_RES, 1 / SIM_RES);
			gl.uniform1i(pressProg.uniforms.uDivergence, divergence.attach(0));
			for (let i = 0; i < PRESSURE_ITERATIONS; i++) {
				gl.uniform1i(pressProg.uniforms.uPressure, pressure.read.attach(1));
				blit(pressure.write);
				pressure.swap();
			}

			gl.useProgram(gradProg.program);
			gl.uniform2f(gradProg.uniforms.texelSize, 1 / SIM_RES, 1 / SIM_RES);
			gl.uniform1i(gradProg.uniforms.uPressure, pressure.read.attach(0));
			gl.uniform1i(gradProg.uniforms.uVelocity, velocity.read.attach(1));
			blit(velocity.write);
			velocity.swap();

			gl.useProgram(advectProg.program);
			gl.uniform2f(advectProg.uniforms.texelSize, 1 / SIM_RES, 1 / SIM_RES);
			gl.uniform1i(advectProg.uniforms.uVelocity, velocity.read.attach(0));
			gl.uniform1i(advectProg.uniforms.uSource, velocity.read.attach(0));
			gl.uniform1f(advectProg.uniforms.dt, dt);
			gl.uniform1f(advectProg.uniforms.dissipation, VELOCITY_DISSIPATION);
			blit(velocity.write);
			velocity.swap();

			gl.uniform1i(advectProg.uniforms.uVelocity, velocity.read.attach(0));
			gl.uniform1i(advectProg.uniforms.uSource, dye.read.attach(1));
			gl.uniform1f(advectProg.uniforms.dissipation, DENSITY_DISSIPATION);
			blit(dye.write);
			dye.swap();

			gl.enable(gl.BLEND);
			gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
			gl.useProgram(dispProg.program);
			gl.uniform1i(dispProg.uniforms.uTexture, dye.read.attach(0));
			blit(null);

			rafId = requestAnimationFrame(step);
		};

		rafId = requestAnimationFrame(step);

		return () => {
			cancelAnimationFrame(rafId);
			window.removeEventListener("resize", resize);
			window.removeEventListener("pointermove", onPointerMove);
		};
	}, [prefersReducedMotion]);

	if (prefersReducedMotion) return null;

	return (
		<canvas
			ref={canvasRef}
			role="img"
			aria-label="Animación de fondo decorativa"
			className="pointer-events-none fixed inset-0 z-30 h-full w-full opacity-55"
		/>
	);
}
