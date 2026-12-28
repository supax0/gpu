#version 450
// The sprites. The bytes beside it are made by `glslangValidator -V --target-env vulkan1.1 -o sprites.frag.spv sprites.frag`.
layout(location = 0) in vec2 v_uv;
layout(location = 1) flat in vec4 v_part;
layout(location = 2) flat in vec4 v_tint;
layout(set = 1, binding = 0) uniform sampler2D sheet;
layout(location = 0) out vec4 color;

void main() {
    vec2 rim = 0.5 / vec2(textureSize(sheet, 0));
    vec2 low = min(v_part.xy, v_part.zw) + rim;
    vec2 high = max(v_part.xy, v_part.zw) - rim;
    color = textureGrad(sheet, clamp(v_uv, low, max(low, high)), dFdx(v_uv), dFdy(v_uv)) * v_tint;
}
