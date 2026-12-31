export interface GrainProgram {
  program: WebGLProgram;
  buffer: WebGLBuffer;
  stage: WebGLUniformLocation | null;
  ratio: WebGLUniformLocation | null;
}
