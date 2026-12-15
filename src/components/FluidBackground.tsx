"use client";

import { useEffect, useRef } from "react";
import { AMBIENT } from "@/lib/motion";

const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

/*
 * Pastel purples folded into each other like slow liquid. Colors are the
 * --fluid-* tokens. `breath` swells the deeper lilac in and out.
 */
const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float time;
uniform float breath;
uniform vec3 base, lilac, deep, sky, blush;
void main() {
  vec2 p = (gl_FragCoord.xy - .5 * size) / max(size.x, size.y * 1.15) * 3.4;
  float t = time * .11;
  for (float i = 1.; i < 5.; i++) {
    p.x += .56 / i * sin(i * 1.35 * p.y + t * 1.3 + i * 1.7);
    p.y += .48 / i * cos(i * 1.20 * p.x - t + i * 2.3);
  }
  float a = .5 + .5 * sin(p.x * 1.25 + p.y * .8 + t);
  float b = .5 + .5 * sin(p.y * 1.5 - p.x * .6 - t * .8);
  float c = .5 + .5 * cos(p.x * 1.7 + p.y * 1.3 + 2.);
  vec3 color = mix(base, lilac, smoothstep(.05, .8, a) * mix(.62, 1., breath));
  color = mix(color, sky, smoothstep(.55, 1., b) * .55);
  color = mix(color, blush, smoothstep(.6, 1., 1. - b) * .6);
  color = mix(color, deep, smoothstep(.45, 1., a * .6 + c * .5) * mix(.3, .95, breath));
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
  gl_FragColor = vec4(color + grain / 255., 1.);
}`;

/** The drawing is all soft gradients, so a small canvas scaled up looks the same and costs almost nothing. */
const SCALE = 0.3;
const FRAME_MS = 1000 / 30;
/** Start partway in, where the purple is already well mixed. */
const START_SECONDS = 20;

const COLORS = ["base", "lilac", "deep", "sky", "blush"] as const;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

/**
 * The moving pastel purple behind every page (CLAUDE.md "Fluid background").
 * One fixed layer in the layout, so it keeps flowing across route changes.
 * Purely decorative: without WebGL the CSS gradient on `.fluid-background`
 * shows, and under prefers-reduced-motion it draws one still frame.
 */
export function FluidBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { antialias: false, depth: false, powerPreference: "low-power" });
    if (!canvas || !gl) return;

    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const styles = getComputedStyle(document.documentElement);
    for (const name of COLORS) {
      const hex = parseInt(styles.getPropertyValue(`--fluid-${name}`).trim().slice(1), 16);
      gl.uniform3f(gl.getUniformLocation(program, name), (hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);
    }
    const size = gl.getUniformLocation(program, "size");
    const time = gl.getUniformLocation(program, "time");
    const breath = gl.getUniformLocation(program, "breath");

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let seconds = START_SECONDS;
    let last = 0;
    let request = 0;

    const draw = () => {
      gl.uniform1f(time, seconds);
      gl.uniform1f(breath, 0.5 + 0.5 * Math.sin((2 * Math.PI * seconds) / AMBIENT.breath));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const tick = (now: number) => {
      request = requestAnimationFrame(tick);
      if (now - last < FRAME_MS - 2) return;
      seconds += Math.min(0.1, (now - last) / 1000);
      last = now;
      draw();
    };
    const play = () => {
      cancelAnimationFrame(request);
      last = performance.now();
      if (motion.matches && !document.hidden) request = requestAnimationFrame(tick);
      else draw();
    };
    const resize = () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * SCALE));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * SCALE));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(size, canvas.width, canvas.height);
      draw();
    };
    // If the browser drops the context, hide the canvas so the CSS gradient shows.
    const lost = () => {
      cancelAnimationFrame(request);
      canvas.style.visibility = "hidden";
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    play();
    motion.addEventListener("change", play);
    document.addEventListener("visibilitychange", play);
    canvas.addEventListener("webglcontextlost", lost);
    return () => {
      cancelAnimationFrame(request);
      observer.disconnect();
      motion.removeEventListener("change", play);
      document.removeEventListener("visibilitychange", play);
      canvas.removeEventListener("webglcontextlost", lost);
    };
  }, []);

  return (
    <div className="fluid-background" aria-hidden="true">
      <canvas ref={ref} className="block size-full" />
    </div>
  );
}
