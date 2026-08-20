"use client";

import { useEffect, useRef } from "react";
import { useStudioStore } from "../lib/store.js";

const domainColors = {
  general: [0.72, 0.61, 0.37],
  skincare: [0.79, 0.66, 0.49],
  haircare: [0.75, 0.54, 0.35],
  makeup: [0.78, 0.37, 0.42],
  fragrance: [0.61, 0.53, 0.77],
};

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

function createProgram(gl, vertexSource, fragmentSource) {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertexShader || !fragmentShader) return null;
  const program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

export default function StageCanvas() {
  const canvasRef = useRef(null);
  const domain = useStudioStore((state) => state.domain);
  const domainRef = useRef(domain);

  useEffect(() => {
    domainRef.current = domain;
  }, [domain]);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = canvasRef.current;
    if (reduceMotion || !canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const vertexSource = `
      attribute vec2 a_position;
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;

    const fragmentSource = `
      precision mediump float;
      uniform vec2 u_resolution;
      uniform vec2 u_mouse;
      uniform float u_time;
      uniform float u_scroll;
      uniform vec3 u_domainColor;

      float circle(vec2 uv, vec2 point, float radius, float blur) {
        float distanceToPoint = distance(uv, point);
        return smoothstep(radius + blur, radius, distanceToPoint);
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / u_resolution.xy;
        vec2 mouse = u_mouse / u_resolution.xy;
        mouse.y = 1.0 - mouse.y;

        float wave = sin((uv.x * 7.0) + (u_time * 0.45) + (u_scroll * 0.002)) * 0.018;
        vec2 silk = vec2(uv.x + wave, uv.y);

        float aura = circle(silk, mouse, 0.05, 0.14);
        float ribbonA = smoothstep(0.015, 0.0, abs(silk.y - (0.28 + sin(silk.x * 4.0 + u_time * 0.3) * 0.04)));
        float ribbonB = smoothstep(0.012, 0.0, abs(silk.y - (0.68 + cos(silk.x * 5.0 - u_time * 0.22) * 0.035)));

        vec3 champagne = u_domainColor;
        vec3 ink = vec3(0.02, 0.018, 0.015);

        float intensity = (aura * 0.5) + (ribbonA * 0.06) + (ribbonB * 0.05);
        vec3 color = mix(ink, champagne, intensity);

        gl_FragColor = vec4(color, min(0.1, intensity * 0.16));
      }
    `;

    const program = createProgram(gl, vertexSource, fragmentSource);
    if (!program) return;

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

    const positionLocation = gl.getAttribLocation(program, "a_position");
    const resolutionLocation = gl.getUniformLocation(program, "u_resolution");
    const mouseLocation = gl.getUniformLocation(program, "u_mouse");
    const timeLocation = gl.getUniformLocation(program, "u_time");
    const scrollLocation = gl.getUniformLocation(program, "u_scroll");
    const domainColorLocation = gl.getUniformLocation(program, "u_domainColor");

    const pointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
    const currentColor = [...domainColors.general];
    let targetColor = [...domainColors.general];
    let frameId;

    function onPointerMove(event) {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    }
    window.addEventListener("pointermove", onPointerMove);

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * ratio);
      canvas.height = Math.floor(window.innerHeight * ratio);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    window.addEventListener("resize", resize);
    resize();

    function render(time) {
      targetColor = [...(domainColors[domainRef.current] || domainColors.general)];
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.enableVertexAttribArray(positionLocation);
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
      gl.uniform2f(
        mouseLocation,
        pointer.x * (canvas.width / window.innerWidth),
        pointer.y * (canvas.height / window.innerHeight)
      );
      gl.uniform1f(timeLocation, time * 0.001);
      gl.uniform1f(scrollLocation, window.scrollY || 0);
      currentColor.forEach((value, index) => {
        currentColor[index] = value + (targetColor[index] - value) * 0.045;
      });
      gl.uniform3f(domainColorLocation, currentColor[0], currentColor[1], currentColor[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      frameId = requestAnimationFrame(render);
    }
    frameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas id="beauty-canvas" aria-hidden="true" ref={canvasRef} />;
}
