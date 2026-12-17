# Cube Image Studio

An editor for coloring the stickers of twisty puzzles and exporting the result as an image. "Cube" is only the product name; the domain is puzzles in general.

## Puzzles and their parts

**Puzzle**:
One kind of twisty puzzle the studio can draw: Megaminx, 3x3, or Pyraminx. Each has exactly one **View**.
_Avoid_: Cube (for anything other than the 3x3), cube type, model

**View**:
The fixed angle a **Puzzle** is drawn from, which decides which **Faces** and **Stickers** appear. The 3x3 shows U, F and R; the Pyraminx is seen from above its U tip and shows F, L and R; the Megaminx shows U, F, L, R, DL and DR.
_Avoid_: Angle, perspective, projection

**Face**:
One flat side of a **Puzzle**, named by its notation letter (U, F, R, L, DL, DR, D).
_Avoid_: Side

**Sticker**:
One colorable area on a **Face**, identified by its **Label**.
_Avoid_: Facelet, tile, cell, polygon

**Label**:
A **Sticker**'s name: its **Face** letter plus a suffix. On the Megaminx and 3x3 the suffix is `C` for the **Center** or a number clockwise from the top-left **Corner** (odd for **Corners**, even for **Edges**); on the Pyraminx it is 1–9, numbered row by row outward from the U tip.
_Avoid_: ID, name, code

**Piece type**:
What kind of piece a **Sticker** belongs to: **Center**, **Edge**, **Corner**, or **Tip**.

**Center**:
On the Megaminx and 3x3, the middle **Sticker** of a **Face**; on the Pyraminx, the triangle next to each **Tip** that turns with it.
_Avoid_: Axial

**Edge**:
A **Sticker** on a piece shared by two **Faces**, lying along the border between them.

**Corner**:
A **Sticker** on a piece shared by three **Faces** of a Megaminx or 3x3.

**Tip**:
A **Sticker** at a corner of a Pyraminx **Face**; it turns on its own.
_Avoid_: Corner (on the Pyraminx)

## Coloring

**Palette**:
The twelve named colors offered for every **Puzzle**, plus a custom color.
_Avoid_: Color scheme, swatches

**Unassigned gray**:
The neutral color a **Sticker** has before it is colored.
_Avoid_: Blank, default color

**Solved scheme**:
The **Palette** color each **Face** of a **Puzzle** has when the puzzle is solved.
_Avoid_: Color scheme, default colors

**Draft**:
The current colors of every **Sticker** of one **Puzzle**, kept in the browser with its own undo history.
_Avoid_: Save, state, project

**Outline**:
The dark lines between **Stickers** in an image: a backing drawn behind them (Megaminx, 3x3) or strokes drawn over them (Pyraminx).
_Avoid_: Border, lines, frame
