import type { GrainRenderer } from '../interfaces/grain-renderer.interface';
import { MIN_BRIGHTNESS, RAMP } from './ramp.film';

const CONTEXT_OPTIONS: WebGLContextAttributes = {
  alpha: true,
  antialias: false,
  powerPreference: 'high-performance',
};

const glslColour = (colour: readonly number[]): string =>
  `vec3(${colour.map((value) => (value / 255).toFixed(4)).join(',')})`;

const RAMP_STEPS = RAMP.slice(1)
  .map(({ at, colour }, i) => {
    const from = RAMP[i].at;
    const amount = `clamp((b-${from.toFixed(3)})/${(at - from).toFixed(3)},0.,1.)`;
    return `c=mix(c,${glslColour(colour)},${amount});`;
  })
  .join('');

const VERTEX_SHADER = `attribute vec4 g;uniform vec2 r;uniform float d;varying float b;void main(){gl_Position=vec4(g.x/r.x*2.-1.,1.-g.y/r.y*2.,0.,1.);gl_PointSize=g.z*d;b=g.w;}`;

const FRAGMENT_SHADER = `precision mediump float;varying float b;void main(){if(b<${MIN_BRIGHTNESS})discard;vec3 c=${glslColour(RAMP[0].colour)};${RAMP_STEPS}gl_FragColor=vec4(c,1.);}`;

interface GrainProgram {
  program: WebGLProgram;
  buffer: WebGLBuffer;
  stage: WebGLUniformLocation | null;
  ratio: WebGLUniformLocation | null;
}

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

/** Compiles, links and binds everything a draw needs; null if the GPU refuses. */
function build(gl: WebGLRenderingContext): GrainProgram | null {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  if (!vertex || !fragment || !program || !buffer) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const grain = gl.getAttribLocation(program, 'g');
  gl.enableVertexAttribArray(grain);
  gl.vertexAttribPointer(grain, 4, gl.FLOAT, false, 0, 0);
  return {
    program,
    buffer,
    stage: gl.getUniformLocation(program, 'r'),
    ratio: gl.getUniformLocation(program, 'd'),
  };
}

/**
 * A canvas that has handed out a WebGL context can never give a 2D one, so the
 * shaders are tried on a spare canvas before the real one is touched.
 */
function canRun(canvas: HTMLCanvasElement): boolean {
  const spare = canvas.ownerDocument.createElement('canvas');
  const gl = spare.getContext('webgl', CONTEXT_OPTIONS);
  if (!gl) return false;
  const built = build(gl) !== null;
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return built;
}

export function createWebglRenderer(canvas: HTMLCanvasElement): GrainRenderer | null {
  if (!canRun(canvas)) return null;
  const gl = canvas.getContext('webgl', CONTEXT_OPTIONS);
  if (!gl) return null;
  let grains = build(gl);
  if (!grains) return null;

  let width = 0;
  let height = 0;
  let ratio = 1;
  let allocated = 0;

  const applySize = (): void => {
    if (!grains) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(grains.stage, width, height);
    gl.uniform1f(grains.ratio, ratio);
  };

  const onLost = (event: Event): void => {
    event.preventDefault();
    grains = null;
  };
  const onRestored = (): void => {
    grains = build(gl);
    allocated = 0;
    applySize();
  };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  return {
    resize(nextWidth, nextHeight, pixelRatio) {
      width = nextWidth;
      height = nextHeight;
      ratio = pixelRatio;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      applySize();
    },
    draw(data, count) {
      if (!grains) return;
      if (data.byteLength !== allocated) {
        allocated = data.byteLength;
        gl.bufferData(gl.ARRAY_BUFFER, allocated, gl.DYNAMIC_DRAW);
      }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, count);
    },
    dispose() {
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      grains = null;
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
