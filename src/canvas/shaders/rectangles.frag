#version 450
// The rectangles of the painter. The bytes beside it are made by `glslangValidator -V --target-env vulkan1.1 -o rectangles.frag.spv rectangles.frag`.
layout(location = 0) in vec2 v_place;
layout(location = 1) in vec2 v_pixel;
layout(location = 2) flat in vec4 v_rect;
layout(location = 3) flat in vec4 v_radii;
layout(location = 4) flat in vec4 v_params;
layout(location = 5) flat in vec4 v_extra;
layout(location = 6) flat in vec4 v_clip;
layout(location = 7) flat in vec4 v_round;
layout(location = 8) flat in vec4 v_color;
layout(location = 9) flat in vec2 v_scale;
layout(set = 1, binding = 0) uniform sampler2D mask_page;
layout(set = 1, binding = 1) uniform sampler2D image_page;
layout(location = 0) out vec4 color;

float box_distance(vec2 p, vec4 rect, vec4 radii) {
    vec2 q = p - (rect.xy + rect.zw) * 0.5;
    vec2 side = q.y < 0.0 ? radii.xy : radii.wz;
    float radius = q.x < 0.0 ? side.x : side.y;
    vec2 d = abs(q) - (rect.zw - rect.xy) * 0.5 + radius;
    return min(max(d.x, d.y), 0.0) + length(max(d, vec2(0.0))) - radius;
}

float smooth_step_of(float x) {
    float y = clamp(x * 1.1283791671, -100.0, 100.0);
    float yy = y * y;
    float z = y + (0.24295 + (0.03395 + 0.0104 * yy) * yy) * (y * yy);
    return z / sqrt(1.0 + z * z);
}

float blurred_box(vec2 p, vec2 size, float radius, float deviation) {
    float spread = 1.4142135624 * max(deviation, 0.00001);
    float inverse_spread = 1.0 / spread;
    float shorter = min(size.x, size.y);
    float r0 = min(length(vec2(radius, spread * 1.15)), 0.5 * shorter);
    float r1 = min(length(vec2(radius, spread * 2.0)), 0.5 * shorter);
    float power = 2.0 * r1 / r0;
    vec2 e = 0.5 * inverse_spread * size;
    float pull = 1.25 * spread * (exp(-e.x * e.x) - exp(-e.y * e.y));
    vec2 pulled = vec2(size.x + min(pull, 0.0), size.y - max(pull, 0.0));
    float height = 0.5 * smooth_step_of(inverse_spread * 0.5 * (max(pulled.x, pulled.y) - 0.5 * radius));
    vec2 q = abs(p) - (pulled * 0.5 - r1);
    vec2 o = max(q, vec2(0.0));
    float outside = pow(pow(o.x, power) + pow(o.y, power), 1.0 / power);
    float d = outside + min(max(q.x, q.y), 0.0) - r1;
    return height * (smooth_step_of(inverse_spread * (shorter + d)) - smooth_step_of(inverse_spread * d));
}

vec4 texel(sampler2D page, vec2 uv, vec2 dx, vec2 dy) {
    vec2 rim = 0.5 / vec2(textureSize(page, 0));
    vec2 low = min(v_extra.xy, v_extra.zw) + rim;
    vec2 high = max(v_extra.xy, v_extra.zw) - rim;
    return textureGrad(page, clamp(uv, low, max(low, high)), dx, dy);
}

void main() {
    int kind = int(v_params.x + 0.5);
    vec2 uv = mix(v_extra.xy, v_extra.zw, (v_place - v_rect.xy) / (v_rect.zw - v_rect.xy));
    vec2 dx = dFdx(uv);
    vec2 dy = dFdy(uv);
    if (v_pixel.x < v_clip.x || v_pixel.y < v_clip.y || v_pixel.x >= v_clip.z || v_pixel.y >= v_clip.w) discard;
    float coverage = 1.0;
    vec4 paint = vec4(1.0);
    if (kind == 2) {
        if (v_place.x > v_extra.x && v_place.y > v_extra.y && v_place.x < v_extra.z && v_place.y < v_extra.w) discard;
        coverage = blurred_box(v_place - (v_rect.xy + v_rect.zw) * 0.5, v_rect.zw - v_rect.xy, v_radii.x, v_params.y);
    } else if (kind == 3) {
        coverage = texel(mask_page, uv, dx, dy).r;
    } else if (kind == 7) {
        paint = texel(image_page, uv, dx, dy);
    } else {
        coverage = clamp(0.5 - box_distance(v_place, v_rect, v_radii) * v_scale.y, 0.0, 1.0);
        if (kind == 1) {
            float width = v_params.y;
            vec4 inner = v_rect + vec4(width, width, -width, -width);
            if (inner.z > inner.x && inner.w > inner.y) {
                float inside = box_distance(v_place, inner, max(v_radii - width, vec4(0.0)));
                coverage -= clamp(0.5 - inside * v_scale.y, 0.0, 1.0);
            }
            coverage = max(coverage, 0.0);
        } else if (kind == 4) {
            paint = texel(image_page, uv, dx, dy);
        } else if (kind == 5) {
            vec2 along = v_extra.zw - v_extra.xy;
            float t = clamp(dot(v_place - v_extra.xy, along) / max(dot(along, along), 0.000001), 0.0, 1.0);
            paint = textureLod(image_page, vec2(v_params.y + t * v_params.z, v_params.w), 0.0);
        } else if (kind == 6) {
            float t = clamp(length(v_place - v_extra.xy) / max(v_extra.z, 0.000001), 0.0, 1.0);
            paint = textureLod(image_page, vec2(v_params.y + t * v_params.z, v_params.w), 0.0);
        }
    }
    coverage *= clamp(0.5 - box_distance(v_pixel, v_round, vec4(v_scale.x)), 0.0, 1.0);
    color = v_color * paint * coverage;
}
