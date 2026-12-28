#version 450
// The rectangles of the painter. The bytes beside it are made by `glslangValidator -V --target-env vulkan1.1 -o rectangles.vert.spv rectangles.vert`.
layout(location = 0) in vec4 a_rect;
layout(location = 1) in vec4 a_radii;
layout(location = 2) in vec4 a_params;
layout(location = 3) in vec4 a_extra;
layout(location = 4) in vec4 a_matrix;
layout(location = 5) in vec4 a_move;
layout(location = 6) in vec4 a_clip;
layout(location = 7) in vec4 a_round;
layout(location = 8) in vec4 a_color;
layout(std140, set = 0, binding = 0) uniform Canvas { vec4 view; };
layout(location = 0) out vec2 v_place;
layout(location = 1) out vec2 v_pixel;
layout(location = 2) flat out vec4 v_rect;
layout(location = 3) flat out vec4 v_radii;
layout(location = 4) flat out vec4 v_params;
layout(location = 5) flat out vec4 v_extra;
layout(location = 6) flat out vec4 v_clip;
layout(location = 7) flat out vec4 v_round;
layout(location = 8) flat out vec4 v_color;
layout(location = 9) flat out vec2 v_scale;

void main() {
    int kind = int(a_params.x + 0.5);
    vec2 corner = vec2(float(gl_VertexIndex & 1), float(gl_VertexIndex >> 1));
    float margin = 1.0 / a_move.w;
    if (kind == 2) margin += 3.0 * a_params.y;
    if (kind == 3 || kind == 7) margin = 0.0;
    vec2 place = mix(a_rect.xy - margin, a_rect.zw + margin, corner);
    vec2 pixel = a_matrix.xy * place.x + a_matrix.zw * place.y + a_move.xy;
    v_place = place;
    v_pixel = pixel;
    v_rect = a_rect;
    v_radii = a_radii;
    v_params = a_params;
    v_extra = a_extra;
    v_clip = a_clip;
    v_round = a_round;
    v_color = vec4(a_color.rgb * a_color.a, a_color.a);
    v_scale = a_move.zw;
    gl_Position = vec4((pixel.x - view.z) * view.x - 1.0, 1.0 - (pixel.y - view.w) * view.y, 0.0, 1.0);
}
