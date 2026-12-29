'use strict';
// Repairs low-quality video while it plays: smooths out noise and compression
// blocks, then sharpens edges. Loaded into the song page before stage.js.
(function (root) {
  const VERTEX = 'attribute vec2 p; varying vec2 uv; void main() { uv = vec2(p.x + 1., 1. - p.y) * .5; gl_Position = vec4(p, 0., 1.); }';
  const FRAGMENT = `precision mediump float;
    varying vec2 uv; uniform sampler2D image; uniform vec2 pixel; uniform float amount;
    void main() {
      vec3 c = texture2D(image, uv).rgb, even = c * 4., smooth_ = c * 4., low = c, high = c;
      float total = 4.;
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
        if (x == 0 && y == 0) continue;
        vec3 s = texture2D(image, uv + vec2(x, y) * pixel).rgb, d = s - c;
        float near = (x == 0 || y == 0) ? 2. : 1.;
        float alike = near * exp(-dot(d, d) * 180.);
        even += s * near; smooth_ += s * alike; total += alike;
        low = min(low, s); high = max(high, s);
      }
      even /= 16.; smooth_ /= total;
      vec3 clean = mix(c, smooth_, min(1., amount));
      vec3 crisp = clean + (clean - even) * amount * 1.6;
      // Stay near the neighbours' range, so that no halos appear around edges.
      vec3 slack = (high - low) * .15;
      gl_FragColor = vec4(clamp(crisp, low - slack, high + slack), 1.);
    }`;

  root.Sharpener = class {
    constructor(canvas) {
      this.canvas = canvas;
      const gl = this.gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
      if (!gl) return;
      const program = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.error('KTV sharpen:', gl.getProgramInfoLog(program)); this.gl = null; return; }
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.bindAttribLocation(program, 0, 'p');
      gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      this.pixel = gl.getUniformLocation(program, 'pixel');
      this.amount = gl.getUniformLocation(program, 'amount');
    }

    // Draws `source` (a canvas) repaired. False when this computer cannot.
    draw(source) {
      const { gl, canvas } = this;
      if (!gl || gl.isContextLost() || !source.width) return false;
      // Small pictures are repaired at the size they are shown, up to double.
      const scale = Math.max(1, Math.min(2, (canvas.clientHeight * (root.devicePixelRatio || 1)) / source.height, 1920 / source.width));
      const width = Math.round(source.width * scale), height = Math.round(source.height * scale);
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
      gl.viewport(0, 0, width, height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
      gl.uniform2f(this.pixel, 1 / source.width, 1 / source.height);
      gl.uniform1f(this.amount, source.height <= 480 ? 1 : source.height <= 720 ? 0.7 : 0.35);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return true;
    }
  };
})(globalThis);
