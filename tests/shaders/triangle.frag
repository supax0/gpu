#version 450
// The triangle of the tests. The bytes beside it are made by `glslangValidator -V --target-env vulkan1.1 -o triangle.frag.spv triangle.frag`.
layout(location = 0) in vec4 v_tint;
layout(location = 0) out vec4 color;

void main() { color = v_tint; }
