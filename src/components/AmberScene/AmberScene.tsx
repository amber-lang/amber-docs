"use client";

import { useEffect, useRef, useState } from "react";
import style from "./AmberScene.module.css";

// Quantized geometry extracted from public/internal/amber.glb
// (111 vertices, 528 indices / 176 triangles):
// Int16 positions (666 B, scaled by POS_SCALE / 32767),
// Int8 normals (333 B, scaled by 1 / 127),
// Uint8 UV.v (111 B, scaled by 1 / 255),
// Uint8 triangle indices (528 B).
const VERTEX_COUNT = 111;
const INDEX_COUNT = 528;
const POS_SCALE = 1.9354100227355957;
const MESH_B64 =
    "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";

const MESH_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNorm;
layout(location=2) in float aV;
uniform float uRot;
uniform float uScale;
uniform vec3 uOffset;
uniform float uAspect;
out vec3 vWorldPos;
out vec3 vNormal;
out float vV;
void main() {
    float c = cos(uRot), s = sin(uRot);
    vec3 p = aPos * ${POS_SCALE.toFixed(7)} * uScale;
    vec3 rp = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c) + uOffset;
    vWorldPos = rp;
    vNormal = vec3(aNorm.x * c + aNorm.z * s, aNorm.y, -aNorm.x * s + aNorm.z * c);
    vV = aV;
    float f = 1.30322537; // 1 / tan(75deg / 2)
    float near = 0.1, far = 1000.0;
    float zv = rp.z - 20.0;
    gl_Position = vec4(rp.x * f / uAspect, rp.y * f, (zv * (far + near) + 2.0 * far * near) / (near - far), -zv);
}`;

const MESH_FS = `#version 300 es
precision highp float;
in vec3 vWorldPos;
in vec3 vNormal;
in float vV;
out vec4 outColor;
const float PI = 3.14159265359;
vec3 srgbToLinear(vec3 c) {
    return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c));
}
void main() {
    // Exact vertical linear gradient from original 512x512 amber-texture.jpg
    vec3 baseSrgb = mix(vec3(0.7685, 0.1883, 0.3998), vec3(0.9099, 0.5135, 0.2081), vV);
    vec3 albedo = srgbToLinear(baseSrgb);
    vec3 N = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 V = normalize(vec3(0.0, 0.0, 20.0) - vWorldPos);
    vec3 Lvec = vec3(-1.0, 1.6, 1.0) - vWorldPos;
    float distSq = max(dot(Lvec, Lvec), 1e-4);
    vec3 L = Lvec * inversesqrt(distSq);
    vec3 H = normalize(V + L);
    float NdotL = max(dot(N, L), 0.0);
    float NdotV = max(dot(N, V), 1e-4);
    float NdotH = max(dot(N, H), 0.0);
    float VdotH = max(dot(V, H), 0.0);
    float roughness = 0.5568181;
    float a = roughness * roughness;
    float a2 = a * a;
    float d = NdotH * NdotH * (a2 - 1.0) + 1.0;
    float D = a2 / (PI * d * d);
    float gView = NdotL * sqrt(a2 + (1.0 - a2) * NdotV * NdotV);
    float gLight = NdotV * sqrt(a2 + (1.0 - a2) * NdotL * NdotL);
    float Vis = 0.5 / max(gView + gLight, 1e-5);
    float F = 0.04 + 0.96 * pow(1.0 - VdotH, 5.0);
    // pointLight: intensity 5, color #FFF380 (linear), decay 2
    vec3 irradiance = vec3(1.0, 0.8963, 0.2159) * (5.0 / distSq) * NdotL;
    // ambientLight: intensity 3
    vec3 color = albedo * (3.0 / PI) + irradiance * (albedo / PI + D * Vis * F);
    outColor = vec4(color, 1.0);
}`;

const QUAD_VS = `#version 300 es
out vec2 vUv;
void main() {
    vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    vUv = p;
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const LUM_FS = `#version 300 es
precision highp float;
uniform sampler2D uTex;
in vec2 vUv;
out vec4 outColor;
void main() {
    vec4 t = texture(uTex, vUv);
    float l = dot(t.rgb, vec3(0.2126, 0.7152, 0.0722));
    float mask = smoothstep(0.3, 0.33, l);
    outColor = vec4(t.rgb * mask, t.a * mask);
}`;

// 13-tap Jimenez downsample matching postprocessing's MipmapBlurPass
const DOWN_FS = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uTexel;
in vec2 vUv;
out vec4 outColor;
void main() {
    vec2 t = uTexel;
    vec4 c = texture(uTex, vUv) * 0.125;
    c += (texture(uTex, vUv + t * vec2(-1.0, 1.0)) + texture(uTex, vUv + t * vec2(1.0, 1.0))
        + texture(uTex, vUv + t * vec2(-1.0, -1.0)) + texture(uTex, vUv + t * vec2(1.0, -1.0))) * 0.125;
    c += (texture(uTex, vUv + t * vec2(-2.0, 2.0)) + texture(uTex, vUv + t * vec2(2.0, 2.0))
        + texture(uTex, vUv + t * vec2(-2.0, -2.0)) + texture(uTex, vUv + t * vec2(2.0, -2.0))) * 0.03125;
    c += (texture(uTex, vUv + t * vec2(0.0, 2.0)) + texture(uTex, vUv + t * vec2(-2.0, 0.0))
        + texture(uTex, vUv + t * vec2(2.0, 0.0)) + texture(uTex, vUv + t * vec2(0.0, -2.0))) * 0.0625;
    outColor = c;
}`;

// 9-tap tent upsample matching postprocessing's MipmapBlurPass (radius = 0.85)
const UP_FS = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform sampler2D uSupport;
uniform vec2 uTexel;
in vec2 vUv;
out vec4 outColor;
void main() {
    vec2 t = uTexel;
    vec4 c = texture(uTex, vUv) * 0.25;
    c += (texture(uTex, vUv + t * vec2(0.0, 1.0)) + texture(uTex, vUv + t * vec2(-1.0, 0.0))
        + texture(uTex, vUv + t * vec2(1.0, 0.0)) + texture(uTex, vUv + t * vec2(0.0, -1.0))) * 0.125;
    c += (texture(uTex, vUv + t * vec2(-1.0, 1.0)) + texture(uTex, vUv + t * vec2(1.0, 1.0))
        + texture(uTex, vUv + t * vec2(-1.0, -1.0)) + texture(uTex, vUv + t * vec2(1.0, -1.0))) * 0.0625;
    outColor = mix(texture(uSupport, vUv), c, 0.85);
}`;

// Bloom composite: intensity = 2.0, BlendFunction.SCREEN, linear -> sRGB
const COMP_FS = `#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform sampler2D uBloom;
in vec2 vUv;
out vec4 outColor;
vec3 linearToSrgb(vec3 c) {
    c = max(c, vec3(0.0));
    return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
void main() {
    vec4 x = texture(uScene, vUv);
    vec4 b = texture(uBloom, vUv);
    vec4 y = vec4(b.rgb * 2.0, max(x.a, b.a));
    vec4 res = mix(x, vec4(x.rgb + y.rgb - min(x.rgb * y.rgb, vec3(1.0)), y.a), y.a);
    float alpha = clamp(res.a, 0.0, 1.0);
    if (alpha <= 0.0) {
        outColor = vec4(0.0);
        return;
    }
    vec3 encoded = clamp(linearToSrgb(res.rgb / alpha), 0.0, 1.0);
    outColor = vec4(encoded * alpha, alpha);
}`;

function decodeMesh() {
    const bin = atob(MESH_B64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const pos = bytes.subarray(0, VERTEX_COUNT * 6);
    const norm = bytes.subarray(VERTEX_COUNT * 6, VERTEX_COUNT * 9);
    const v = bytes.subarray(VERTEX_COUNT * 9, VERTEX_COUNT * 10);
    const idx = bytes.subarray(VERTEX_COUNT * 10, VERTEX_COUNT * 10 + INDEX_COUNT);
    return { pos, norm, v, idx };
}

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
    const s = gl.createShader(type);
    if (!s) throw new Error("shader");
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        const err = gl.getShaderInfoLog(s);
        gl.deleteShader(s);
        throw new Error(err || "compile");
    }
    return s;
}

function link(gl: WebGL2RenderingContext, vs: string, fs: string) {
    const p = gl.createProgram();
    if (!p) throw new Error("program");
    let a: WebGLShader | null = null;
    let b: WebGLShader | null = null;
    try {
        a = compile(gl, gl.VERTEX_SHADER, vs);
        b = compile(gl, gl.FRAGMENT_SHADER, fs);
        gl.attachShader(p, a);
        gl.attachShader(p, b);
        gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
            throw new Error(gl.getProgramInfoLog(p) || "link");
        }
        return p;
    } catch (err) {
        gl.deleteProgram(p);
        throw err;
    } finally {
        if (a) gl.deleteShader(a);
        if (b) gl.deleteShader(b);
    }
}

interface Target {
    fb: WebGLFramebuffer;
    tex: WebGLTexture;
    w: number;
    h: number;
}

export default function AmberScene() {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [failed, setFailed] = useState<string | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const gl = canvas.getContext("webgl2", {
            alpha: true,
            antialias: false,
            depth: false,
            premultipliedAlpha: true,
            powerPreference: "low-power",
        });
        if (!gl) {
            setFailed("WebGL2 unavailable");
            return;
        }

        const mesh = decodeMesh();

        let internalFmt: number = gl.RGBA8;
        let texType: number = gl.UNSIGNED_BYTE;
        let samples = 0;

        let meshProg: WebGLProgram | null = null;
        let lumProg: WebGLProgram | null = null;
        let downProg: WebGLProgram | null = null;
        let upProg: WebGLProgram | null = null;
        let compProg: WebGLProgram | null = null;
        let meshVao: WebGLVertexArrayObject | null = null;
        let quadVao: WebGLVertexArrayObject | null = null;
        let buffers: WebGLBuffer[] = [];

        let uRot: WebGLUniformLocation | null = null;
        let uScale: WebGLUniformLocation | null = null;
        let uOffset: WebGLUniformLocation | null = null;
        let uAspect: WebGLUniformLocation | null = null;
        let uDownTexel: WebGLUniformLocation | null = null;
        let uUpTexel: WebGLUniformLocation | null = null;

        let msaaFb: WebGLFramebuffer | null = null;
        let msaaColor: WebGLRenderbuffer | null = null;
        let msaaDepth: WebGLRenderbuffer | null = null;
        let sceneTarget: Target | null = null;
        let lumTarget: Target | null = null;
        let downTargets: Target[] = [];
        let upTargets: Target[] = [];
        let width = 0;
        let height = 0;
        let contextLost = gl.isContextLost();

        const makeTarget = (w: number, h: number): Target | null => {
            const tex = gl.createTexture();
            const fb = gl.createFramebuffer();
            if (!tex || !fb) {
                if (tex) gl.deleteTexture(tex);
                if (fb) gl.deleteFramebuffer(fb);
                return null;
            }
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texImage2D(gl.TEXTURE_2D, 0, internalFmt, w, h, 0, gl.RGBA, texType, null);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
            if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
                gl.deleteFramebuffer(fb);
                gl.deleteTexture(tex);
                return null;
            }
            return { fb, tex, w, h };
        };

        const clearHandles = () => {
            msaaFb = msaaColor = msaaDepth = null;
            sceneTarget = lumTarget = null;
            downTargets = [];
            upTargets = [];
            buffers = [];
            meshVao = quadVao = null;
            meshProg = lumProg = downProg = upProg = compProg = null;
            width = height = 0;
        };

        const destroyTargets = () => {
            if (msaaFb) gl.deleteFramebuffer(msaaFb);
            if (msaaColor) gl.deleteRenderbuffer(msaaColor);
            if (msaaDepth) gl.deleteRenderbuffer(msaaDepth);
            for (const t of [sceneTarget, lumTarget, ...downTargets, ...upTargets]) {
                if (t) {
                    gl.deleteFramebuffer(t.fb);
                    gl.deleteTexture(t.tex);
                }
            }
            msaaFb = msaaColor = msaaDepth = null;
            sceneTarget = lumTarget = null;
            downTargets = [];
            upTargets = [];
        };

        const disposeResources = () => {
            destroyTargets();
            for (const b of buffers) gl.deleteBuffer(b);
            if (meshVao) gl.deleteVertexArray(meshVao);
            if (quadVao) gl.deleteVertexArray(quadVao);
            if (meshProg) gl.deleteProgram(meshProg);
            if (lumProg) gl.deleteProgram(lumProg);
            if (downProg) gl.deleteProgram(downProg);
            if (upProg) gl.deleteProgram(upProg);
            if (compProg) gl.deleteProgram(compProg);
            buffers = [];
            meshVao = quadVao = null;
            meshProg = lumProg = downProg = upProg = compProg = null;
            width = height = 0;
        };

        const initResources = (): boolean => {
            if (contextLost || gl.isContextLost()) {
                contextLost = true;
                clearHandles();
                return false;
            }
            disposeResources();
            const hasColorBufferFloat = Boolean(gl.getExtension("EXT_color_buffer_float"));
            const hasHalfFloat =
                hasColorBufferFloat || Boolean(gl.getExtension("EXT_color_buffer_half_float"));
            internalFmt = hasHalfFloat ? gl.RGBA16F : gl.RGBA8;
            texType = hasHalfFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
            // Multisampled RGBA16F requires EXT_color_buffer_float; pick highest common sample count <= 4
            samples = 0;
            if (hasColorBufferFloat || !hasHalfFloat) {
                const colorCounts = gl.getInternalformatParameter(
                    gl.RENDERBUFFER,
                    internalFmt,
                    gl.SAMPLES
                ) as Int32Array | null;
                const depthCounts = gl.getInternalformatParameter(
                    gl.RENDERBUFFER,
                    gl.DEPTH_COMPONENT16,
                    gl.SAMPLES
                ) as Int32Array | null;
                if (colorCounts && depthCounts) {
                    const depthSet = new Set(depthCounts);
                    for (const count of colorCounts) {
                        if (count <= 4 && count > samples && depthSet.has(count)) {
                            samples = count;
                        }
                    }
                }
            }

            try {
                meshProg = link(gl, MESH_VS, MESH_FS);
                lumProg = link(gl, QUAD_VS, LUM_FS);
                downProg = link(gl, QUAD_VS, DOWN_FS);
                upProg = link(gl, QUAD_VS, UP_FS);
                compProg = link(gl, QUAD_VS, COMP_FS);

                meshVao = gl.createVertexArray();
                if (!meshVao) throw new Error("vao");
                gl.bindVertexArray(meshVao);

                const bindAttr = (loc: number, data: Uint8Array, size: number, type: number) => {
                    const buf = gl.createBuffer();
                    if (!buf) throw new Error("buffer");
                    buffers.push(buf);
                    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
                    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
                    gl.enableVertexAttribArray(loc);
                    gl.vertexAttribPointer(loc, size, type, true, 0, 0);
                };
                bindAttr(0, mesh.pos, 3, gl.SHORT);
                bindAttr(1, mesh.norm, 3, gl.BYTE);
                bindAttr(2, mesh.v, 1, gl.UNSIGNED_BYTE);

                const idxBuf = gl.createBuffer();
                if (!idxBuf) throw new Error("buffer");
                buffers.push(idxBuf);
                gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
                gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.idx, gl.STATIC_DRAW);

                quadVao = gl.createVertexArray();
                if (!quadVao) throw new Error("vao");
            } catch (err) {
                if (gl.isContextLost()) {
                    contextLost = true;
                    clearHandles();
                } else {
                    disposeResources();
                    setFailed(err instanceof Error ? err.message : "Shader compilation failed");
                }
                return false;
            }

            uRot = gl.getUniformLocation(meshProg, "uRot");
            uScale = gl.getUniformLocation(meshProg, "uScale");
            uOffset = gl.getUniformLocation(meshProg, "uOffset");
            uAspect = gl.getUniformLocation(meshProg, "uAspect");

            gl.useProgram(lumProg);
            gl.uniform1i(gl.getUniformLocation(lumProg, "uTex"), 0);
            gl.useProgram(downProg);
            gl.uniform1i(gl.getUniformLocation(downProg, "uTex"), 0);
            uDownTexel = gl.getUniformLocation(downProg, "uTexel");
            gl.useProgram(upProg);
            gl.uniform1i(gl.getUniformLocation(upProg, "uTex"), 0);
            gl.uniform1i(gl.getUniformLocation(upProg, "uSupport"), 1);
            uUpTexel = gl.getUniformLocation(upProg, "uTexel");
            gl.useProgram(compProg);
            gl.uniform1i(gl.getUniformLocation(compProg, "uScene"), 0);
            gl.uniform1i(gl.getUniformLocation(compProg, "uBloom"), 1);
            return true;
        };

        const allocateTargets = (w: number, h: number): boolean => {
            destroyTargets();
            canvas.width = w;
            canvas.height = h;

            sceneTarget = makeTarget(w, h);
            if (!sceneTarget) return false;

            msaaFb = gl.createFramebuffer();
            msaaColor = gl.createRenderbuffer();
            msaaDepth = gl.createRenderbuffer();
            if (!msaaFb || !msaaColor || !msaaDepth) return false;

            gl.bindFramebuffer(gl.FRAMEBUFFER, msaaFb);
            const allocMsaa = (s: number) => {
                gl.bindRenderbuffer(gl.RENDERBUFFER, msaaColor);
                if (s > 1) {
                    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, internalFmt, w, h);
                } else {
                    gl.renderbufferStorage(gl.RENDERBUFFER, internalFmt, w, h);
                }
                gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, msaaColor);
                gl.bindRenderbuffer(gl.RENDERBUFFER, msaaDepth);
                if (s > 1) {
                    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.DEPTH_COMPONENT16, w, h);
                } else {
                    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
                }
                gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, msaaDepth);
            };
            allocMsaa(samples);
            if (samples > 1 && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
                samples = 0;
                allocMsaa(0);
            }
            if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
                return false;
            }

            lumTarget = makeTarget(w, h);
            if (!lumTarget) return false;

            let mw = Math.max(1, Math.round(w / 2));
            let mh = Math.max(1, Math.round(h / 2));
            for (let i = 0; i < 8; i++) {
                const down = makeTarget(mw, mh);
                const up = makeTarget(mw, mh);
                if (!down || !up) {
                    if (down) {
                        gl.deleteFramebuffer(down.fb);
                        gl.deleteTexture(down.tex);
                    }
                    if (up) {
                        gl.deleteFramebuffer(up.fb);
                        gl.deleteTexture(up.tex);
                    }
                    return false;
                }
                downTargets.push(down);
                upTargets.push(up);
                if (mw <= 2 && mh <= 2) break;
                mw = Math.max(1, Math.round(mw / 2));
                mh = Math.max(1, Math.round(mh / 2));
            }
            return true;
        };

        const resize = (): boolean => {
            if (contextLost || !meshProg) return false;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const targetW = Math.max(1, Math.round(canvas.clientWidth * dpr));
            const targetH = Math.max(1, Math.round(canvas.clientHeight * dpr));
            if (targetW === width && targetH === height && sceneTarget && msaaFb && lumTarget) {
                return true;
            }

            width = 0;
            height = 0;
            const scales = targetW > 1 || targetH > 1 ? [1, 0.5] : [1];
            for (const factor of scales) {
                const w = Math.max(1, Math.round(targetW * factor));
                const h = Math.max(1, Math.round(targetH * factor));
                if (allocateTargets(w, h)) {
                    width = w;
                    height = h;
                    return true;
                }
                if (gl.isContextLost()) {
                    contextLost = true;
                    clearHandles();
                    return false;
                }
            }

            disposeResources();
            setFailed("Failed to allocate WebGL framebuffers");
            return false;
        };

        let frame = 0;
        let rotY = 0;
        let scale = 0.001;
        let rafId = 0;
        let isVisible = true;
        let isDocVisible = !document.hidden;

        const render = () => {
            rafId = 0;
            if (
                contextLost ||
                !isVisible ||
                !isDocVisible ||
                !sceneTarget ||
                !lumTarget ||
                !msaaFb ||
                !meshProg ||
                !lumProg ||
                !downProg ||
                !upProg ||
                !compProg
            ) {
                return;
            }

            rotY -= 0.01;
            frame++;
            const posY = Math.sin(frame / 50) / 8;
            if (frame < 100) {
                scale = Math.max(0.001, Math.log(frame) / 4.6);
            } else {
                scale = 1;
            }

            // 1. Render crystal into MSAA HDR buffer
            gl.bindFramebuffer(gl.FRAMEBUFFER, msaaFb);
            gl.viewport(0, 0, width, height);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
            gl.enable(gl.DEPTH_TEST);
            gl.disable(gl.CULL_FACE); // doubleSided material
            gl.useProgram(meshProg);
            gl.uniform1f(uRot, rotY);
            gl.uniform1f(uScale, scale);
            gl.uniform3f(uOffset, 0.05, posY, 0);
            gl.uniform1f(uAspect, width / height);
            gl.bindVertexArray(meshVao);
            gl.drawElements(gl.TRIANGLES, INDEX_COUNT, gl.UNSIGNED_BYTE, 0);

            // Resolve MSAA -> sceneTarget
            gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msaaFb);
            gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, sceneTarget.fb);
            gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST);

            gl.disable(gl.DEPTH_TEST);
            gl.bindVertexArray(quadVao);

            // 2. Luminance threshold pass
            gl.bindFramebuffer(gl.FRAMEBUFFER, lumTarget.fb);
            gl.viewport(0, 0, lumTarget.w, lumTarget.h);
            gl.useProgram(lumProg);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, sceneTarget.tex);
            gl.drawArrays(gl.TRIANGLES, 0, 3);

            // 3. Downsample mip chain
            gl.useProgram(downProg);
            let prev = lumTarget;
            for (const dst of downTargets) {
                gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb);
                gl.viewport(0, 0, dst.w, dst.h);
                gl.uniform2f(uDownTexel, 1 / prev.w, 1 / prev.h);
                gl.bindTexture(gl.TEXTURE_2D, prev.tex);
                gl.drawArrays(gl.TRIANGLES, 0, 3);
                prev = dst;
            }

            // 4. Upsample mip chain (tent filter, radius 0.85)
            gl.useProgram(upProg);
            let bloomOut = prev;
            for (let i = downTargets.length - 2; i >= 0; i--) {
                const dst = upTargets[i];
                const support = downTargets[i];
                gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb);
                gl.viewport(0, 0, dst.w, dst.h);
                gl.uniform2f(uUpTexel, 1 / bloomOut.w, 1 / bloomOut.h);
                gl.activeTexture(gl.TEXTURE0);
                gl.bindTexture(gl.TEXTURE_2D, bloomOut.tex);
                gl.activeTexture(gl.TEXTURE1);
                gl.bindTexture(gl.TEXTURE_2D, support.tex);
                gl.drawArrays(gl.TRIANGLES, 0, 3);
                bloomOut = dst;
            }

            // 5. Composite bloom + scene to canvas
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.viewport(0, 0, width, height);
            gl.useProgram(compProg);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, sceneTarget.tex);
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, bloomOut.tex);
            gl.drawArrays(gl.TRIANGLES, 0, 3);

            rafId = requestAnimationFrame(render);
        };

        const schedule = () => {
            if (!rafId && !contextLost && isVisible && isDocVisible && meshProg) {
                rafId = requestAnimationFrame(render);
            }
        };

        const cancelFrame = () => {
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
            }
        };

        const onVisChange = () => {
            isDocVisible = !document.hidden;
            if (!isDocVisible) cancelFrame();
            schedule();
        };
        document.addEventListener("visibilitychange", onVisChange);

        const onContextLost = (e: Event) => {
            e.preventDefault();
            contextLost = true;
            cancelFrame();
            clearHandles();
        };

        const onContextRestored = () => {
            contextLost = false;
            if (initResources() && resize()) {
                schedule();
            }
        };

        // Install context listeners before initialization so losses during setup remain recoverable
        canvas.addEventListener("webglcontextlost", onContextLost);
        canvas.addEventListener("webglcontextrestored", onContextRestored);

        if (!contextLost && initResources()) {
            resize();
        }

        const ro = new ResizeObserver(() => {
            if (resize()) schedule();
        });
        ro.observe(canvas);

        const io = new IntersectionObserver((entries) => {
            if (entries.length === 0) return;
            isVisible = entries[entries.length - 1].isIntersecting;
            if (!isVisible) cancelFrame();
            schedule();
        });
        io.observe(canvas);

        schedule();

        return () => {
            cancelFrame();
            ro.disconnect();
            io.disconnect();
            document.removeEventListener("visibilitychange", onVisChange);
            canvas.removeEventListener("webglcontextlost", onContextLost);
            canvas.removeEventListener("webglcontextrestored", onContextRestored);
            if (!contextLost) {
                disposeResources();
            }
        };
    }, []);

    if (failed) {
        throw new Error(failed);
    }

    return (
        <div className={style.amber}>
            <canvas
                ref={canvasRef}
                style={{ width: "100%", height: "100%", display: "block", pointerEvents: "none" }}
                aria-hidden="true"
            />
        </div>
    );
}
