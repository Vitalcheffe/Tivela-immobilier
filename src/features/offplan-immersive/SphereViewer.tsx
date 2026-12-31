'use client';

import { useEffect, useRef } from 'react';

export function SphereViewer({ src, label }: { src: string; label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl');
    if (!gl) return;

    const vertex = `
      attribute vec2 a;
      varying vec2 v;
      void main() {
        v = a;
        gl_Position = vec4(a, 0.0, 1.0);
      }
    `;
    const fragment = `
      precision mediump float;
      varying vec2 v;
      uniform sampler2D uTex;
      uniform vec2 uAngle;
      uniform float uAspect;
      void main() {
        vec3 dir = normalize(vec3(v.x * uAspect, v.y, -1.2));
        float cy = cos(uAngle.y);
        float sy = sin(uAngle.y);
        dir = vec3(dir.x, dir.y * cy - dir.z * sy, dir.y * sy + dir.z * cy);
        float cx = cos(uAngle.x);
        float sx = sin(uAngle.x);
        dir = vec3(dir.x * cx + dir.z * sx, dir.y, -dir.x * sx + dir.z * cx);
        float lon = atan(dir.x, dir.z);
        float lat = asin(clamp(dir.y, -1.0, 1.0));
        vec2 uv = vec2(lon / 6.2831853 + 0.5, 0.5 - lat / 3.1415926);
        gl_FragColor = texture2D(uTex, uv);
      }
    `;

    function compile(type: number, source: string) {
      const shader = gl!.createShader(type);
      if (!shader) return null;
      gl!.shaderSource(shader, source);
      gl!.compileShader(shader);
      return shader;
    }

    const vs = compile(gl.VERTEX_SHADER, vertex);
    const fs = compile(gl.FRAGMENT_SHADER, fragment);
    const program = gl.createProgram();
    if (!vs || !fs || !program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const image = new Image();
    image.crossOrigin = 'anonymous';
    let yaw = 0;
    let pitch = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let frame = 0;
    let ready = false;

    function resize() {
      if (!canvas) return;
      const width = canvas.clientWidth * window.devicePixelRatio;
      const height = canvas.clientHeight * window.devicePixelRatio;
      canvas.width = width;
      canvas.height = height;
      gl!.viewport(0, 0, width, height);
    }

    function draw() {
      if (!ready || !canvas) return;
      resize();
      gl!.uniform2f(gl!.getUniformLocation(program!, 'uAngle'), yaw, pitch);
      gl!.uniform1f(gl!.getUniformLocation(program!, 'uAspect'), canvas.width / Math.max(1, canvas.height));
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
      frame = requestAnimationFrame(draw);
    }

    image.onload = () => {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      ready = true;
      draw();
    };
    image.src = src;

    const onDown = (event: PointerEvent) => {
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
    };
    const onMove = (event: PointerEvent) => {
      if (!dragging) return;
      yaw += (event.clientX - lastX) * 0.005;
      pitch = Math.max(-1.2, Math.min(1.2, pitch + (event.clientY - lastY) * 0.005));
      lastX = event.clientX;
      lastY = event.clientY;
    };
    const onUp = () => {
      dragging = false;
    };
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [src]);

  return <canvas ref={canvasRef} aria-label={label} className="h-[min(70vh,520px)] w-full touch-none rounded-[24px] bg-[#111111]" />;
}
