#version 450
// The sprites. The bytes beside it are made by `glslangValidator -V --target-env vulkan1.1 -o sprites.vert.spv sprites.vert`.
layout(location = 0) in vec4 a_place;
layout(location = 1) in vec4 a_part;
layout(location = 2) in vec4 a_turn;
layout(location = 3) in vec4 a_tint;
layout(std140, set = 0, binding = 0) uniform World { vec4 turn; vec4 move; };
layout(location = 0) out vec2 v_uv;
layout(location = 1) flat out vec4 v_part;
layout(location = 2) flat out vec4 v_tint;

void main() {
    vec2 corner = vec2(float(gl_VertexIndex & 1), float(gl_VertexIndex >> 1));
    vec2 p = (corner - a_turn.xy) * a_place.zw;
    float s = sin(a_turn.z);
    float c = cos(a_turn.z);
    vec2 world = a_place.xy + vec2(c * p.x - s * p.y, s * p.x + c * p.y);
    v_uv = mix(a_part.xy, a_part.zw, corner);
    v_part = a_part;
    v_tint = vec4(a_tint.rgb * a_tint.a, a_tint.a);
    gl_Position = vec4(turn.xy * world.x + turn.zw * world.y + move.xy, 0.0, 1.0);
}
