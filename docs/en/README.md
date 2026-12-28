<div align="center">

<img src="https://raw.githubusercontent.com/sultan-language/sultanc-vscode/main/icons/sultanc-logo.svg" alt="SultanC" width="80">

# gpu

**Drawing and computing with the graphics card, through one interface on Linux, macOS, Windows and FreeBSD**

<img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT">

[العربية](../../README.md) · **English**

</div>

Gives SultanC programs the graphics card through a small, safe interface that is the same over Metal, Direct3D 11, Vulkan and OpenGL. On it is a 2D renderer that draws what the package `graphics` draws in memory: rectangles, borders, shadows, paths, images and text. Above that is what games need: sprites, a camera and matrices.

## Features

- Four backends, chosen when the program runs, each opening the library of the system by itself: Metal on macOS, Direct3D 11 on Windows, Vulkan 1.1 and later on Linux and FreeBSD, and there OpenGL 3.3 or OpenGL ES 3 through EGL for old cards
- A program may name the backend it wants. When it names none, those of the system are tried in order
- A program starts on a machine without a card or its library, and gets an error that says what each backend answered, so that it can draw in memory instead
- Drawing in a window from the handles of the system, with resizing, the scale of the screen, and waiting for the refresh or not; or in a texture without a window, whose pixels are read back
- Buffers, textures, samplers, shaders and pipelines, each with one owner that frees it once: cube and array textures, mip levels, updates of a part, multisampling, depth and stencil
- Passes with several targets, with clearing, loading and storing, indexed and instanced draws, viewport and scissor
- Computing on the card where it can
- The source of a shader for each backend in its own language, and its errors with their lines
- Every wrong size, format, layout or use is refused before it reaches the driver, with a message in Arabic and English, and the checks are the same on every system
- A lost device is an error that the program handles: it opens a new device and goes on
- The 2D renderer: rounded rectangles with their borders and shadows computed in the shader, paths filled and stroked with smooth edges, images and nine-patches, linear and radial gradients, and text from an atlas that evicts what is old
- Clips by a rectangle, a rounded rectangle or a path, opacity of groups, transforms, and blending in the color space in which `graphics` blends
- Draws that follow each other are joined into one, and the statistics of each frame tell its draws and passes
- Sprites with rotation and tint, thousands of them in one draw, a 2D camera, matrices for drawing in three dimensions, smooth frame times and fixed steps

## Installation

With [Supax](https://github.com/sultan-language/supax), in the project's directory:

```sh
supax add gpu
```

## Modules

`gpu` alone is enough for most programs, since it has every public name.

| Module | Arabic name | Contents |
|---|---|---|
| `gpu.devices` | `رسوميات.أجهزة` | Opening a device, making its resources, writing to them and reading from them |
| `gpu.resource` | `رسوميات.موارد` | The buffer, texture, sampler, shader, pipeline and surface |
| `gpu.options` | `رسوميات.خيارات` | The options of resources and passes, and blending |
| `gpu.state` | `رسوميات.حالات` | Kinds of use, primitives, comparing, filtering and culling |
| `gpu.format` | `رسوميات.صيغ` | Formats of textures, vertices and indices |
| `gpu.pass` | `رسوميات.تمريرات` | The render pass and the compute pass |
| `gpu.window` | `رسوميات.نوافذ` | The window handles of each system |
| `gpu.limits` | `رسوميات.حدود` | What the card can do |
| `gpu.bytes` | `رسوميات.بايتات` | Writing vertices, indices and uniforms |
| `gpu.error` | `رسوميات.أخطاء` | Errors and their messages |
| `gpu.canvas.gpu_painter` | `رسوميات.لوحة.رسام_البطاقة` | The 2D renderer |
| `gpu.canvas.text_painter` | `رسوميات.لوحة.رسام_النصوص` | Drawing text that is laid out |
| `gpu.canvas.gradient` | `رسوميات.لوحة.تدرج` | Gradients |
| `gpu.canvas.transform` | `رسوميات.لوحة.تحويل` | Translation, scaling and rotation |
| `gpu.games.sprites` | `رسوميات.ألعاب.كائنات_رسومية` | Drawing sprites, and turning an image into a texture |
| `gpu.games.camera` | `رسوميات.ألعاب.كاميرا` | The 2D camera |
| `gpu.games.matrices` | `رسوميات.ألعاب.مصفوفات` | Vectors and matrices |
| `gpu.games.frame_times` | `رسوميات.ألعاب.أزمنة_الإطارات` | Frame times and steps |

## Notes

- Drawing is for one thread: a device and all that is made on it belong to its thread, and on macOS that is the first thread when a window has a surface.
- Shaders are not translated from one language to another. A program gives the source of each backend it wants, and a backend without one returns an error that says so. A program on Linux that gives only the source of OpenGL names OpenGL when it opens the device.
- A shader for Vulkan is modules of SPIR-V that were compiled before, with uniforms in set 0, textures with their samplers in set 1 and storage in set 2. The number of the binding is that of the slot.
- A shader for OpenGL is written without its version line, which the package adds. It gives the place of a vertex to the function `gpu_position`, which the package adds too, so that the top and the depth are as in the other backends.
- Depth goes from 0 to 1, and the first row of every texture is the top, on every system.
- Window handles are pointers from outside that cannot be checked, so the names of the functions that take them start with `unchecked`. A program must keep the window open as long as its surface lives.
- On Wayland the window must be made with the system's `libwayland`, from which Vulkan and EGL take the two pointers.
- When a device is lost, all that was made on it is gone. The renderer drops what it kept for the old device with `forget_device`, and then draws on the new one.
- The renderer draws only on a target that has the size of the frame in pixels and one sample. Its smooth edges are computed, not taken from multisampling.
- A rounded clip has a smooth edge when it is the only one and is upright. A second rounded clip, a turned clip and a clip by a path use the stencil, and their edges are hard.
- A path of up to 256 pixels is drawn with a mask from `graphics`, and a larger one with triangles. The soft edge of a path that crosses itself is on one side. `graphics` keeps curves as short lines, so a transform that enlarges a path does not make it smoother.
- The shadow is a formula that comes near a Gaussian blur of a rounded rectangle, so it may differ slightly from the shadow of `graphics`.
- Images that are cut or turned have hard edges.
- The values of indices are not checked against the vertex buffer, since that means reading every buffer.
- Computing with OpenGL needs 4.3 or OpenGL ES 3.1. The limits of the device tell whether it can compute.
- A Vulkan that runs in the processor is opened only when the program allows it, and, unless it is named, only after the other backends have failed.
- This version has no textures that are three-dimensional, compressed or written by shaders, no indirect draws, no blending whose factors differ between targets, no GLX, and no OpenGL on Windows and macOS.
- The uniforms of a shader are written with each draw, up to 4096 bytes. Larger ones go into a buffer.

## Dependencies

Installed automatically: [graphics](https://github.com/supax0/graphics), [text_layout](https://github.com/supax0/text_layout)

From the system: Metal and QuartzCore on macOS, d3d11 and d3dcompiler_47 on Windows, and libvulkan or libEGL on Linux and FreeBSD. They are opened when the program runs, and are not needed to build it.

## License

[MIT](../../LICENSE). [NOTICE](../../NOTICE) has the notices of the projects the package follows. The font of the tests is under the [OFL](../../tests/fixtures/OFL.txt).
