#version 450
// The cube. The bytes beside it are made by `glslangValidator -V --target-env vulkan1.1 -o cube.frag.spv cube.frag`.
layout(location = 0) in vec3 v_normal;
layout(location = 0) out vec4 color;

void main() {
    float light = max(dot(normalize(v_normal), normalize(vec3(0.4, 0.8, 0.6))), 0.0);
    color = vec4(vec3(0.95, 0.62, 0.18) * (0.2 + 0.8 * light), 1.0);
}
