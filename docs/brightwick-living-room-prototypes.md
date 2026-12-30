# Brightwick living room: four prototype images

Prompt for Gemini image generation. Goal: four concept images of the family
living room so Kevin and Helen can pick a direction before modelling.

Brief from the design thread, in one line: a cozy library living room with
bookshelves on every wall and a fireplace with sofas in the middle, inside a
modern, glassy house where you can see the snowy village outside at all times.

## Attach to every generation

1. `assets/courtyard.jpg`: the current game. Use it for art style, character
   look, snow and lighting.
2. `docs/user/brightwick-2.5.1-family.jpg`: Kevin, Helen, Harry Pawter and
   Filippe together.
3. `docs/user/brightwick-2.7.0-harry.png` and
   `docs/user/brightwick-2.7.0-filippe.png`: the two plush companions.
4. Optional mood images for the library feeling (attach from the thread).

## How to run

Generate one image per prompt below, four in total. Paste the shared brief
first, then one shot block. Do not ask for a grid. Use 16:9 at 2K or 4K.
Generate each shot two or three times and keep the best.

## Shared brief (paste first)

```text
Create one production concept image for Brightwick, a cozy 3D village life game.
The attached courtyard screenshot is the game. Match its art style exactly:
stylized, chunky, rounded low-poly shapes, soft matte surfaces, warm glowing
windows, gentle shadows, bright snow, a warm and inviting palette. It must look
like a screenshot of the same game, not a painting or a photograph. Use the
attached family images for the four characters' look and proportions.

Room to design: the family living room inside a modern glass house in a snowy
village.
- Bookshelves cover the walls from floor to ceiling, filled with colourful
  books. A rolling ladder or mezzanine gallery is welcome.
- A large fireplace sits on one wall. Two or three deep sofas and a rug sit in
  the middle of the room, facing the fireplace.
- The remaining walls are floor-to-ceiling glass with slim dark frames and a
  sliding door. Through them you always see the snowy village: cottages with
  lit windows, fir trees and falling snow.
- Modern architecture outside: flat roof, clean lines, warm wood and white
  walls. Outside and inside see each other at all times.

Characters: show all four family members, each doing something clear.
- Kevin: on the sofa reading a book.
- Helen: reaching for a book on a high shelf, leading the scene.
- Harry Pawter, the teddy bear: sitting on the sofa arm with a mug.
- Filippe, the seal: lying on the rug in front of the fire.

Rules: original designs only. No recognizable characters, costumes or props
from any film. Take only the feeling from the mood images: many books, warmth,
firelight. No text, no logos, no user interface, no watermark, no extra people.
Keep every shape simple enough to build as low-poly game models.
```

## Shot 1: gameplay view (day)

```text
Camera: the game's own view, an orthographic isometric angle looking down at
about 45 degrees, like the courtyard screenshot. Show the living room as a
dollhouse cutaway with the near walls and roof removed, so the whole floor plan
is readable. The glass house sits among snow, firs and the existing cottages.
Midday light. The room must read clearly at gameplay zoom: book walls, the
fireplace, the sofa circle and the four characters each identifiable at a glance.
```

## Shot 2: inside at eye level (evening)

```text
Camera: eye level, standing just inside the room, wide view. The fireplace and
sofa circle are in the middle ground on one side. A full glass wall on the other
side opens onto the snowy village at dusk, with lit cottage windows outside and
soft reflections of bookshelves in the glass. Warm firelight and cool blue
window light mix. This image tests the cozy feeling: books, fire and the view
outside all visible at once.
```

## Shot 3: from outside through the glass (dusk)

```text
Camera: outside in the snow, a three-quarter view of the glass house at dusk,
slightly above eye level. Snow on the flat roof and ground, fir trees nearby.
Through the glass, the whole living room is visible: wall-to-wall books, the
fireplace glowing, the four family members inside, the sofas and rug. Warm
interior light spills onto the snow. This image tests the "see inside at all
times" requirement and the modern exterior design.
```

## Shot 4: top-down layout (day)

```text
Camera: straight top-down view of the living room with the roof removed, like
an architect's model rendered in the game's style. Show the full floor plan:
bookshelf walls, the fireplace wall, the glass wall with its sliding door, the
sofa circle and rug, ladder, a coffee table, and the four characters in place.
Snowy village visible beyond the glass. Even, clear daylight so the layout is
easy to read. This image is the reference for building the room in the game.
```

## Check before sharing

Compare each image side by side with `assets/courtyard.jpg`.

- Same art style as the courtyard screenshot.
- Books on at least three walls, floor to ceiling.
- Fireplace with sofas in the middle of the room.
- Snowy village visible through glass.
- Modern exterior: flat roof, slim dark frames, wood and white.
- All four family members present, each with a clear action.
- No text, no interface, no watermark, no film characters.
- Four images show the same room, not four different rooms.

Pick the direction, then note which image to model from.
