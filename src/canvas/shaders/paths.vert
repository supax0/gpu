#version 450
// The paths of the painter. The bytes beside it are made by `glslangValidator -V --target-env vulkan1.1 -o paths.vert.spv paths.vert`.
layout(location = 0) in vec2 a_pixel;
layout(location = 1) in vec2 a_edge;
layout(location = 2) in vec4 a_color;
layout(std140, set = 0, binding = 0) uniform Shape { vec4 view; vec4 clip; vec4 round_clip; vec4 style; vec4 matrix; vec4 move; vec4 line; };
layout(location = 0) out vec2 v_pixel;
layout(location = 1) out vec2 v_edge;
layout(location = 2) flat out vec4 v_color;

void main() {
    v_pixel = a_pixel;
    v_edge = a_edge;
    v_color = vec4(a_color.rgb * a_color.a, a_color.a);
    vec2 p = (a_pixel - view.zw) * view.xy;
    gl_Position = vec4(p.x - 1.0, 1.0 - p.y, 0.0, 1.0);
}
