import React, { useEffect, useRef, useState } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { shaderLogger } from '@/lib/logger';

const VERTEX_SHADER_SRC = `
  attribute vec2 a_pos;
  void main() {
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER_SRC = `
  precision mediump float;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_hover;
  uniform float u_light;
  uniform float u_dpr;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.55;
    for (int i = 0; i < 3; i++) {
      v += amp * vnoise(p);
      p = p * 2.03 + vec2(17.1, 31.7);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    // Współrzędne w pikselach CSS (góra-lewo = (0,0))
    vec2 px = vec2(gl_FragCoord.x, u_resolution.y - gl_FragCoord.y) / u_dpr;
    vec2 resCss = u_resolution / u_dpr;

    float cell = 44.0;
    vec2 cellId = floor(px / cell);

    // Nieregularny, organiczny kształt zamiast okręgu (szum FBM + losowość komórek)
    vec2 toMouse = px - u_mouse;
    float rawDist = length(toMouse);

    float slowT = u_time * 0.22;
    float shapeNoise = fbm(px * 0.0085 + vec2(slowT, -slowT * 0.7));
    float detailNoise = vnoise(px * 0.022 - vec2(slowT * 0.8, slowT * 0.5));
    float cellRand = hash21(cellId + floor(u_time * 0.15) * 0.0);

    // Silne zniekształcenie konturu, aby obszar reakcji tworzył nieregularne, przypadkowe kształty
    float warpedDist = rawDist * (0.65 + 0.95 * shapeNoise) + (detailNoise - 0.5) * 95.0;
    float organicMask = (1.0 - smoothstep(45.0, 210.0, warpedDist)) * u_hover;

    // Losowe wygaszanie części komórek wzmacnia nieregularny wzór
    float cellPatch = smoothstep(0.18, 0.78, shapeNoise * 0.7 + cellRand * 0.55);
    float influence = organicMask * cellPatch;

    // Ledwo zauważalne falowanie samych linii siatki wewnątrz kształtu
    float drift = sin((px.x + px.y) * 0.025 - u_time * 1.1 + shapeNoise * 4.0) * influence;
    vec2 warped = px + vec2(drift * 0.65, -drift * 0.55);

    vec2 gridMod = mod(warped, cell);
    vec2 distEdge = min(gridMod, cell - gridMod);
    float dLine = min(distEdge.x, distEdge.y);

    // Cienka linia siatki ~1px
    float line = 1.0 - smoothstep(0.0, 1.0, dLine);

    // Drobne przecięcia siatki
    float dCross = length(distEdge);
    float crossDot = 1.0 - smoothstep(0.5, 1.6, dCross);

    // Wygaszenie przy krawędziach viewportu
    vec2 uv = px / max(resCss, vec2(1.0));
    float edgeFade = smoothstep(0.0, 0.14, uv.x) * smoothstep(1.0, 0.86, uv.x)
                   * smoothstep(0.0, 0.12, uv.y) * smoothstep(1.0, 0.85, uv.y);
    float mask = mix(0.4, 1.0, edgeFade);

    // Bardzo stonowana paleta i minimalna widoczność (zero rozjaśniania tła!)
    vec3 baseCol = mix(vec3(0.55, 0.68, 0.88), vec3(0.22, 0.28, 0.38), u_light);
    vec3 accentCol = mix(vec3(0.88, 0.64, 0.24), vec3(0.52, 0.26, 0.08), u_light);

    float baseAlpha = mix(0.024, 0.030, u_light) * mask;
    float hoverLineBoost = influence * mix(0.055, 0.065, u_light);
    float dotAlpha = crossDot * (baseAlpha * 1.25 + influence * mix(0.085, 0.095, u_light));
    float lineAlpha = line * (baseAlpha + hoverLineBoost);

    vec3 lineCol = mix(baseCol, accentCol, clamp(influence * 0.85, 0.0, 0.75));
    float totalAlpha = clamp(max(lineAlpha, dotAlpha), 0.0, 0.16);

    gl_FragColor = vec4(lineCol * totalAlpha, totalAlpha);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function GridShaderBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  const redrawRef = useRef<(() => void) | null>(null);
  const [fallbackCss, setFallbackCss] = useState(false);

  themeRef.current = theme;

  useEffect(() => {
    redrawRef.current?.();
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let gl: WebGLRenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl', {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      gl = null;
    }

    if (!gl) {
      shaderLogger.debug('WebGL unavailable, falling back to static CSS grid');
      setFallbackCss(true);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      setFallbackCss(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setFallbackCss(true);
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setFallbackCss(true);
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    const uRes = gl.getUniformLocation(program, 'u_resolution');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uHover = gl.getUniformLocation(program, 'u_hover');
    const uLight = gl.getUniformLocation(program, 'u_light');
    const uDpr = gl.getUniformLocation(program, 'u_dpr');

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(window.innerWidth * dpr));
      height = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl!.viewport(0, 0, width, height);
    };

    resize();

    const targetMouse = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.35 };
    const currentMouse = { x: targetMouse.x, y: targetMouse.y };
    let targetHover = 0;
    let currentHover = 0;
    let rafId = 0;
    let startTime = performance.now();
    let isVisible = !document.hidden;

    const drawFrame = (now: number) => {
      if (!gl) return;
      const elapsed = reducedMotion ? 0 : (now - startTime) * 0.001;

      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.1;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.1;
      currentHover += (targetHover - currentHover) * 0.07;

      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uMouse, currentMouse.x, currentMouse.y);
      gl.uniform1f(uHover, reducedMotion ? 0 : currentHover);
      gl.uniform1f(uLight, themeRef.current === 'light' ? 1.0 : 0.0);
      gl.uniform1f(uDpr, dpr);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!isVisible) return;
      drawFrame(now);

      // Gdy kursor jest aktywny lub animacja wygaszania jeszcze trwa, kontynuujemy płynnie
      const stillSettling =
        currentHover > 0.003 ||
        targetHover > 0.003 ||
        Math.abs(targetMouse.x - currentMouse.x) > 0.25 ||
        Math.abs(targetMouse.y - currentMouse.y) > 0.25;

      if (!reducedMotion && stillSettling) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const ensureRunning = () => {
      if (reducedMotion) {
        drawFrame(performance.now());
        return;
      }
      if (!rafId && isVisible) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      targetMouse.x = e.clientX;
      targetMouse.y = e.clientY;
      targetHover = 1;
      ensureRunning();
    };

    const onPointerLeave = () => {
      targetHover = 0;
      ensureRunning();
    };

    const onResize = () => {
      resize();
      drawFrame(performance.now());
    };

    const onVisibility = () => {
      isVisible = !document.hidden;
      if (isVisible) {
        startTime = performance.now();
        drawFrame(performance.now());
        if (targetHover > 0) ensureRunning();
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    // Pierwsza statyczna klatka natychmiast przy starcie
    drawFrame(performance.now());
    redrawRef.current = () => drawFrame(performance.now());

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('blur', onPointerLeave);
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      redrawRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      gl?.deleteBuffer(buffer);
      gl?.deleteProgram(program);
      gl?.deleteShader(vs);
      gl?.deleteShader(fs);
    };
  }, []);

  if (fallbackCss) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none opacity-[0.025]"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--color-blue) 1px, transparent 1px), linear-gradient(to bottom, var(--color-blue) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 w-full h-full pointer-events-none"
    />
  );
}
