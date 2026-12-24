# Selection and filters
Choose part of the drawing to move, erase or adjust.

## Select
| Tool | Key | How to use it |
|---|---|---|
| Rectangle selection | [[M]] | Drag |
| Ellipse selection | [[O]] | Drag |
| Lasso | [[L]] | Trace freehand |
| Select by color | [[W]] | Click a color and adjust the tolerance |

[[Shift]] adds to the selection; [[Alt]] subtracts; both together keep only what is common.

The **Select** menu has expand, contract, feather and invert. [[Ctrl+A]] selects everything and [[Ctrl+D]] clears.

## Move and transform
[[Ctrl+T]] opens free transform: move, rotate, skew or resize. [[Enter]] confirms and [[Esc]] cancels.

## Turn a selection into a mask
**Select > Selection to mask** hides everything outside the selection without erasing anything.

## Filters
They are in the **Filter** menu, and a preview appears before you apply:

- **Color and light**: brightness and contrast, hue and saturation, levels and curves.
- **Blur**: Gaussian, motion, spin and zoom.
- **Detail**: sharpen, noise and grain.
- **Distortion**: ripple, twirl and sphere.

If there is a selection, a filter that changes the layer only works inside it.

## Choose how the filter works
In the filter window, **How to apply** has three options:

| Option | What happens |
|---|---|
| **Change the layer** | The pixels change. To go back, use [[Ctrl+Z]] |
| **Smart filter** | Affects only that layer, and you can change the values at any time |
| **Adjustment layer** | Affects everything below it in the same group, and you can change the values at any time |

The smart filters of a layer are in the **Layers** panel: edit, reorder or remove them there. A vector layer has no smart filters: group it, or use an adjustment layer.
