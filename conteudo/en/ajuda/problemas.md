# Common problems
What to check before deciding something is broken.

## The brush does not paint
Check, in this order:

1. The chosen layer is a paint layer, not a vector one.
2. It is visible and not locked.
3. There is no active selection somewhere else. [[Ctrl+D]] clears it.
4. The bar at the bottom does not show **Target: MASK**.
5. **Lock transparency** is not ticked.
6. The color is not the same as the background, and the opacity is not zero.

## I cannot draw a shape
Shapes need a vector layer. Create one with **Layer > New vector layer**.

## The image gets less sharp while I draw
Rabisco may reduce the preview for a moment to keep the stroke fluid. The file does not change, and sharpness comes back by itself.

## The program is slow
- Hide layers you are not using.
- Close other heavy programs.
- In **Help > Performance level…**, see the recommendation for your computer.

## "Saving failed" appeared
The disk may be full or not writable. Choose **Save elsewhere** before closing. Only use **Discard changes** if you do not need them: they cannot be recovered.

## The program closed by itself
When you open it again, accept the document recovery. Rabisco shows a report of what happened; it is not sent to anyone, and you can save a copy.

## I deleted a document by accident
Deleting from the library removes the file from the disk, and Rabisco cannot undo that. Its automatic backups may still be in the hidden `.backups` folder, inside the **Rabisco** folder. Also look for a copy you kept somewhere else.

## I did not find my answer
[Tell us what happened](/feedback/). Say what you did, what you expected and what you saw.
