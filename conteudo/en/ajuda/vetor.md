# Vector and text
Shapes, curves and letters that stay editable.

> Shapes and paths live on vector layers. To create one: **Layer > New vector layer**.

## Shapes
Press [[U]], choose rectangle, ellipse, polygon, star or line in the list above the drawing, and drag. For exact measurements, fill in **New shape by numbers** in the panel and click **Create shape**.

## Curves with the Pen
Press [[P]].

1. Click to create a corner point.
2. Click and drag to create a point with handles, which bends the line.
3. Click the first point to close the path, or press [[Esc]] to leave it open.

To change a finished path, press [[Q]] (**Edit points**). Drag points and handles, or select several with a rectangle. [[Delete]] removes the chosen ones.

A ready-made shape, such as a star, first needs **Vector > Convert to path**.

## Color and stroke
With the **Move and transform** tool ([[V]]), click the shape and scroll the **Properties** panel:

- **Fill**: none, solid, linear gradient, radial gradient or image pattern.
- **Stroke**: color, width, caps, joins and dashes. Width 0 removes the stroke.

## Join and cut shapes
Choose two or more shapes with [[Shift]] and click. The operations are in the **Vector** menu and in the **Properties** panel:

| Operation | Result |
|---|---|
| Union | One shape with everything |
| Subtract | Takes one shape out of the other |
| Intersect | Only the common part stays |
| Exclude | Everything stays except the common part |

In the panel, tick **Keep the original shapes** if you want to keep the ones the result came from.

## Turn paint into vector
Choose a paint layer and **Layer > Trace to vector…**. In black and white, shades of gray or color, the preview shows the outline before you create it. The result is a new vector layer above the original, which does not change.

## Text
Press [[T]]. Click to write from a point, or drag to create a box, which wraps lines by itself. [[Esc]] finishes, and a click on the text edits it again.

Font, size, weight, alignment and spacing are in the panel. If a document uses a font your computer does not have, Rabisco tells you which one is missing and shows another in its place.

To treat letters as drawings, use the **Text** menu and convert them to paths. After that, they can no longer be edited as text.
