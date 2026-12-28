#version 450
// The paths of the painter. The bytes beside it are made by `glslangValidator -V --target-env vulkan1.1 -o paths.frag.spv paths.frag`.
layout(location = 0) in vec2 v_pixel;
layout(location = 1) in vec2 v_edge;
layout(location = 2) flat in vec4 v_color;
layout(std140, set = 0, binding = 0) uniform Shape { vec4 view; vec4 clip; vec4 round_clip; vec4 style; vec4 matrix; vec4 move; vec4 line; };
layout(set = 1, binding = 0) uniform sampler2D image_page;
layout(location = 0) out vec4 color;

float box_distance(vec2 p, vec4 rect, float radius) {
    vec2 d = abs(p - (rect.xy + rect.zw) * 0.5) - (rect.zw - rect.xy) * 0.5 + radius;
    return min(max(d.x, d.y), 0.0) + length(max(d, vec2(0.0))) - radius;
}

void main() {
    if (v_pixel.x < clip.x || v_pixel.y < clip.y || v_pixel.x >= clip.z || v_pixel.y >= clip.w) discard;
    float coverage = clamp((1.0 - abs(v_edge.x * 2.0 - 1.0)) * v_edge.y, 0.0, 1.0);
    if (coverage < style.z) discard;
    vec4 paint = vec4(1.0);
    if (style.y > 0.5) {
        vec2 place = matrix.xy * v_pixel.x + matrix.zw * v_pixel.y + move.xy;
        vec2 along = line.zw - line.xy;
        float t = style.y > 1.5 ? length(place - line.xy) / max(line.z, 0.000001)
            : dot(place - line.xy, along) / max(dot(along, along), 0.000001);
        paint = textureLod(image_page, vec2(move.z + clamp(t, 0.0, 1.0) * move.w, style.w), 0.0);
    }
    coverage *= clamp(0.5 - box_distance(v_pixel, round_clip, style.x), 0.0, 1.0);
    color = v_color * paint * coverage;
}
