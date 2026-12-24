# What Rabisco is
A desktop graphics editor that brings together two things that usually live in separate programs: digital painting and vector drawing.

## Paint and vector, in a few words each
**Paint** works with pixels. It is the pencil line, the texture, the patch of color: beautiful up close, but tied to the size it was made in.

**Vector** works with shapes. A circle is stored as a circle, with a center, a size and a color. You change whatever you like later, and it stays sharp on a business card or a billboard.

Many illustrations need both. The outline of a character calls for clean curves; skin, hair and sky call for a brush.

## The problem it solves
People who mix the two techniques often start in one program and finish in another. Something is lost at every switch: a shape turns into pixels, a layer disappears, a color shifts, and going back means doing it again.

In Rabisco, a paint layer and a vector layer sit on top of each other in the same file. Masks, groups and blend modes work for both.

## Who it is for
- **Illustrators** who want brushes that respond to pressure, layers and fine control.
- **Designers** who need curves, shapes, text and exact color, and texture too.
- **Learners** who need a program that works offline and explains what it does.

## The story so far
"Rabisco" is Portuguese for a scribble: the quick, careless drawing in the corner of a notebook. The name is a reminder of where almost every drawing begins.

| When | What happened |
|---|---|
| November 2026 | The project starts in Brazil. Its principles are written down before the first line of the editor. The name Rabisco and the `.rbsc` file format are chosen on the first day. |
| Early December 2026 | Prototypes test whether a single engine can combine paint and vector quickly. It can, and they become the basis of the editor. Linux gets the same standing as Windows and macOS. |
| Late December 2026 | The editor for the first version works from end to end: create, paint, draw, save and export. Testing begins. |

What comes next is in the [project status](/#situacao).

## What does not change
These principles were written before the code, and everything that goes into Rabisco follows them:

- **Write first, confirm later.** The program only says it saved once the change is on the disk.
- **It works offline.** The local editor depends on no server.
- **Your files keep opening.** A new version must open documents from earlier ones.
- **What you did not ask for does not happen.** If an action loses something, such as turning vector into pixels, the program tells you first.

## What it is not
Rabisco is not trying to be a copy of Photoshop, Illustrator or Procreate. The first version does not handle CMYK, does not open PSD, and does not run on tablets, phones or in the browser.
