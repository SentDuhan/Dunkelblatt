/* ══════════════════════════════════════════════════════════════════════════
   DUNKELBLATT — js/smoke.js   (Rauch-Animation im Hero)
   ══════════════════════════════════════════════════════════════════════════

   Erzeugt den Rauch hinter dem „D" auf der Startseite. Kein Bild, sondern per
   WebGL (Berechnung über die Grafikkarte) zur Laufzeit gerendert.

   Jedes <canvas> mit dem Attribut data-smoke erhält beim Laden die Animation.
   Die Farbe lässt sich über data-smoke-color setzen (Standard: #d4ab44).

   Aufbau:
     FRAGMENT_SHADER / VERTEX_SHADER  das kleine Grafikprogramm, das den Rauch
        Pixel für Pixel zeichnet (Sprache GLSL).
     SmokeRenderer  richtet WebGL ein und zeichnet jeden Frame neu.
     Am Ende  sucht alle canvas[data-smoke] und startet je einen Renderer.
   Unterstützt der Browser kein WebGL2, passiert nichts (kein Fehler, kein Rauch).
   ══════════════════════════════════════════════════════════════════════════ */

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
out vec4 O;
uniform float time;
uniform vec2 resolution;
uniform vec3 u_color;

#define FC gl_FragCoord.xy
#define R resolution
#define T (time+660.)

float rnd(vec2 p){p=fract(p*vec2(12.9898,78.233));p+=dot(p,p+34.56);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1,0)),u.x),mix(rnd(i+vec2(0,1)),rnd(i+1.),u.x),u.y);}
float fbm(vec2 p){float t=.0,a=1.;for(int i=0;i<5;i++){t+=a*noise(p);p*=mat2(1,-1.2,.2,1.2)*2.;a*=.5;}return t;}

void main(){
  vec2 uv=(FC-.5*R)/R.y;
  vec3 col=vec3(1);
  uv.x+=.25;
  uv*=vec2(2,1);

  float n=fbm(uv*.28-vec2(T*.01,0));
  n=noise(uv*3.+n*2.);

  col.r-=fbm(uv+vec2(0,T*.015)+n);
  col.g-=fbm(uv*1.003+vec2(0,T*.015)+n+.003);
  col.b-=fbm(uv*1.006+vec2(0,T*.015)+n+.006);

  col=mix(col, u_color, dot(col,vec3(.21,.71,.07)));

  col=mix(vec3(.08),col,min(time*.1,1.));
  col=clamp(col,.08,1.);
  O=vec4(col,1);
}`;

const VERTEX_SHADER = `#version 300 es
precision highp float;
in vec4 position;
void main(){ gl_Position = position; }`;

function hexToRgb(hex) {
  const r = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return r
    ? [parseInt(r[1], 16) / 255, parseInt(r[2], 16) / 255, parseInt(r[3], 16) / 255]
    : [0.5, 0.5, 0.5];
}

class SmokeRenderer {
  constructor(canvas, color = '#d4ab44') {
    this.canvas         = canvas;
    this.color          = hexToRgb(color);
    this.gl             = canvas.getContext('webgl2');
    this.program        = null;
    this.buffer         = null;
    this.vao            = null;
    this.rafId          = null;
    this._onResize      = () => this._resize();

    if (!this.gl) {
      console.warn('WebGL2 not supported — smoke animation disabled');
      return;
    }
    this._setup();
    this._resize();
    window.addEventListener('resize', this._onResize, { passive: true });

    this._loop(0);
  }

  setColor(hex) {
    this.color = hexToRgb(hex);
  }

  _compile(type, source) {
    const { gl } = this;
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader error:', gl.getShaderInfoLog(shader));
    }
    return shader;
  }

  _setup() {
    const { gl } = this;
    const vs = this._compile(gl.VERTEX_SHADER,   VERTEX_SHADER);
    const fs = this._compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);

    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(prog));
      return;
    }
    this.program = prog;

    // VAO — required in WebGL2 to persist attribute state across draw calls
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);

    // Vertex buffer — full-screen quad
    this.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,1,-1,-1,1,1,1,-1]), gl.STATIC_DRAW);

    const pos = gl.getAttribLocation(prog, 'position');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    gl.bindVertexArray(null);

    // Cache uniform locations
    this.uResolution = gl.getUniformLocation(prog, 'resolution');
    this.uTime       = gl.getUniformLocation(prog, 'time');
    this.uColor      = gl.getUniformLocation(prog, 'u_color');
  }

  _resize() {
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const w   = this.canvas.offsetWidth;
    const h   = this.canvas.offsetHeight;
    this.canvas.width  = w * dpr;
    this.canvas.height = h * dpr;
    if (this.gl) this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  _render(now) {
    const { gl, program, vao, canvas } = this;
    if (!gl || !program || !vao) return;
    gl.clearColor(0.05, 0.04, 0.03, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.bindVertexArray(vao);
    gl.uniform2f(this.uResolution, canvas.width, canvas.height);
    gl.uniform1f(this.uTime,       now * 1e-3);
    gl.uniform3fv(this.uColor,     this.color);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindVertexArray(null);
  }

  _loop(now) {
    this._render(now);
    this.rafId = requestAnimationFrame((t) => this._loop(t));
  }

  destroy() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this._onResize);
    if (this.gl && this.vao) this.gl.deleteVertexArray(this.vao);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('canvas[data-smoke]').forEach(canvas => {
    const color = canvas.dataset.smokeColor || '#d4ab44';
    new SmokeRenderer(canvas, color);
  });
});
