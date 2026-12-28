#version 450
// The triangle of the tests. The bytes beside it are made by `glslangValidator -V --target-env vulkan1.1 -o triangle.vert.spv triangle.vert`.
layout(location = 0) in vec2 place;
layout(location = 1) in vec4 tint;
layout(std140, set = 0, binding = 0) uniform Move { vec4 move; };
layout(location = 0) out vec4 v_tint;

void main() {
    v_tint = tint;
    gl_Position = vec4(place + move.xy, 0.5 + move.z, 1.0);
}
