#version 450
// The cube. The bytes beside it are made by `glslangValidator -V --target-env vulkan1.1 -o cube.vert.spv cube.vert`.
layout(location = 0) in vec3 place;
layout(location = 1) in vec3 normal;
layout(std140, set = 0, binding = 0) uniform Scene { mat4 to_screen; mat4 to_world; };
layout(location = 0) out vec3 v_normal;

void main() {
    v_normal = (to_world * vec4(normal, 0.0)).xyz;
    gl_Position = to_screen * vec4(place, 1.0);
}
