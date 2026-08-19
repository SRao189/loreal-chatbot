const canvas = document.querySelector("#beauty-canvas");
const lens = document.querySelector(".cursor-lens");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const domainColors = {
  general: [0.78, 0.64, 0.34],
  skincare: [0.86, 0.68, 0.58],
  haircare: [0.72, 0.42, 0.22],
  makeup: [0.72, 0.16, 0.24],
  fragrance: [0.44, 0.34, 0.78],
};

if (!reduceMotion && canvas) {
  initBeautyShader(canvas);
  initCursorLens();
  initStoryReveal();
} else {
  initStoryReveal({ instant: true });
}

function initBeautyShader(targetCanvas) {
  const gl = targetCanvas.getContext("webgl", {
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

      float aura = circle(silk, mouse, 0.20, 0.44);
      float ribbonA = smoothstep(0.015, 0.0, abs(silk.y - (0.28 + sin(silk.x * 4.0 + u_time * 0.3) * 0.04)));
      float ribbonB = smoothstep(0.012, 0.0, abs(silk.y - (0.68 + cos(silk.x * 5.0 - u_time * 0.22) * 0.035)));
      float vignette = smoothstep(0.92, 0.22, distance(uv, vec2(0.5)));

      vec3 champagne = u_domainColor;
      vec3 porcelain = vec3(0.94, 0.88, 0.74);
      vec3 ink = vec3(0.02, 0.018, 0.015);

      float intensity = 0.16 + (aura * 0.65) + (ribbonA * 0.42) + (ribbonB * 0.34);
      vec3 color = mix(porcelain, champagne, intensity);
      color = mix(color, ink, (1.0 - vignette) * 0.10);

      gl_FragColor = vec4(color, min(0.92, intensity * 0.95 + 0.24));
    }
  `;

  const program = createProgram(gl, vertexSource, fragmentSource);
  if (!program) return;

  const positionBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  const positionLocation = gl.getAttribLocation(program, "a_position");
  const resolutionLocation = gl.getUniformLocation(program, "u_resolution");
  const mouseLocation = gl.getUniformLocation(program, "u_mouse");
  const timeLocation = gl.getUniformLocation(program, "u_time");
  const scrollLocation = gl.getUniformLocation(program, "u_scroll");
  const domainColorLocation = gl.getUniformLocation(program, "u_domainColor");
  const pointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
  const currentColor = [...domainColors.general];
  let targetColor = [...domainColors.general];

  window.addEventListener("studio:domain", (event) => {
    targetColor = [...(domainColors[event.detail.domain] || domainColors.general)];
  });

  window.addEventListener("pointermove", (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  });

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    targetCanvas.width = Math.floor(window.innerWidth * ratio);
    targetCanvas.height = Math.floor(window.innerHeight * ratio);
    targetCanvas.style.width = `${window.innerWidth}px`;
    targetCanvas.style.height = `${window.innerHeight}px`;
    gl.viewport(0, 0, targetCanvas.width, targetCanvas.height);
  }

  window.addEventListener("resize", resize);
  resize();

  function render(time) {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.enableVertexAttribArray(positionLocation);
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(resolutionLocation, targetCanvas.width, targetCanvas.height);
    gl.uniform2f(mouseLocation, pointer.x * (targetCanvas.width / window.innerWidth), pointer.y * (targetCanvas.height / window.innerHeight));
    gl.uniform1f(timeLocation, time * 0.001);
    gl.uniform1f(scrollLocation, window.scrollY || 0);
    currentColor.forEach((value, index) => {
      currentColor[index] = value + (targetColor[index] - value) * 0.045;
    });
    gl.uniform3f(domainColorLocation, currentColor[0], currentColor[1], currentColor[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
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

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

function initCursorLens() {
  if (!lens || window.matchMedia("(pointer: coarse)").matches) return;

  window.addEventListener("pointermove", (event) => {
    if (event.target.closest(".chat-card, .chat-form, .studio-console")) {
      lens.classList.remove("is-visible", "is-active");
      return;
    }

    lens.classList.add("is-visible");
    lens.style.left = `${event.clientX}px`;
    lens.style.top = `${event.clientY}px`;
  });

  document.querySelectorAll(".chat-card, .chat-form, .studio-console").forEach((element) => {
    element.addEventListener("pointerenter", () => lens.classList.remove("is-visible"));
  });

  document.querySelectorAll("a, .advisor-panel, .brand-header, .story-steps li").forEach((element) => {
    element.addEventListener("pointerenter", () => lens.classList.add("is-active"));
    element.addEventListener("pointerleave", () => lens.classList.remove("is-active"));
  });
}

function initStoryReveal(options = {}) {
  const steps = document.querySelectorAll(".story-steps li");
  if (!steps.length) return;

  if (options.instant || !("IntersectionObserver" in window)) {
    steps.forEach((step) => step.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.22 }
  );

  steps.forEach((step, index) => {
    step.style.transitionDelay = `${index * 90}ms`;
    observer.observe(step);
  });
}
