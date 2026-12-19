# Skiss

Skiss is a drawing and cut-file studio for phones, tablets and computers. You draw in layers with pressure-sensitive and textured brushes, then turn the work into files for a vinyl cutter: single outlines, 2–6 colour layers, shadow box papercraft sheets and sketch-pen lines.

It runs in the browser, installs to the home screen like an app, and works offline. Drawings stay on the device that made them.

**Version 0.6.4 (test)**

## New in 0.6.4

- **Eyedropper.** It's a new tool in the left rail, or press **K**. Tap anywhere on the drawing to pick up that colour, and Skiss goes back to the tool you were using. With the brush, fill or text, **Alt+click** picks a colour without switching tools.
- **Turn the page.**
  - **Phones and tablets:** twist two fingers.
  - **Computers:** use the ⟲ ⟳ buttons next to the zoom, or press **R** / **Shift+R** to turn 15° at a time.
  - **Straightening:** the angle shows next to the zoom. Tap it to straighten the page. Turning only changes your view, not the drawing, the files or the export.
- **Lasso keeps text editable.** Text inside a lasso loop moves and resizes as text, so you can still edit it with the Text tool afterwards. Duplicating, deleting and saving as a sticker include the text too. Turning or flipping text inside a selection still makes it part of the picture, and Skiss tells you when that happens.
- **Sharp close-ups.** On computers and tablets, zoom in past about 240% and stop, and Skiss redraws what's on screen at full sharpness. While you're still zooming or moving, you see the normal view for a moment. Phones keep the normal view to save memory.

## New in 0.6.3

- **Choose the layer order.** In **Cut files › Colours**, each colour has **↓** and **↑** buttons, and the colours run from **Bottom** to **Top**. When layers are stacked, each colour runs underneath everything above it, so the order decides what you weed.
  - **Lightning, cracks, veins and fine lines:** move the *line colour* to the **bottom**, under the main colour. It becomes one solid shape that's easy to weed, and the main colour on top has the lines cut out of it, so they show through.
  - If the fine-line colour sits above the main colour, you have to keep thin strips of vinyl when weeding, and they tear or merge.
  - Skiss remembers your order for similar colours next time.

## New in 0.6.2

- **Border layer for cut files.** In **Cut files › Colours** (or **Layers**), tap **Border** to add an outline round the whole design, cut from its own colour of vinyl. Set **Border width** in mm and pick its **Colour**. The border is file 1 and goes down first, so the design sits on top of it. It makes a dark design stand out on a dark shirt.
- **Mirror for iron-on.** Tap **Mirror for iron-on** and every cut file downloads already flipped for heat-transfer vinyl. The zip name and the Read me say so, and you mustn't flip the files again in Silhouette Studio.
- **Finer Remove background.** Strength now runs from 1 to 12. Use **1–3** to lift a near-black subject off a dark background, such as a black silhouette on navy. The default (8) works as before.
- **Remove background trims the picture.** After removing a background, Skiss cuts away the empty edges and resizes the picture to a normal placing size, so the subject fills the page and cuts in more detail.
- **Fixes:**
  - **Show all** re-ticks every layer in Cut files.
  - Swapping pictures no longer carries old ticks across to a new colour that has the same name.
  - On mid-size screens, **Insert** and **Reference** show their names, so they're harder to mix up.

### Example: a glowing silhouette on a dark background, as black, blue and a grey border
1. **Insert › Image or photo**, then pick the picture.
2. Tap **Remove background**, then set **Strength** to **3**. The navy goes and the black body stays.
3. Tap **Place**, then open **Cut files › Colours** and set **Colours** to **2** (black and blue).
4. Tap **Border**, and set it to **2 mm** and **grey**. Turn on **Mirror for iron-on** if you're using heat-transfer vinyl.
5. Move **blue** to the bottom with its **↓** button, so the black on top has the lightning cut out of it.
6. Tap **DXF**. You get Border, then blue, then black, in pressing order.

## New in 0.6.1

- **Remove background (no AI).** When you place a photo or picture, tap **Remove background**. Skiss finds the plain colour round the edges and removes it in one go. Then tap any leftovers, such as the space inside a mug handle or a letter, to remove those too. **Strength** sets how different a colour can be and still go. Undo steps back one tap at a time. Tap the button again to stop removing and move the picture, then tap **Place**.
- **Rubber › Tap colour.** Choose the Rubber, then **Tap colour**, and tap an area of colour to remove it from the current layer. This works on pictures you've already placed, fills and drawings.
- **Fixes:** tapping a drawing's name in the gallery now opens it, and Undo and Redo now work while Cut files is open.

---

## What's in this folder

| File or folder | What it does |
|---|---|
| `index.html` | The page that loads Skiss |
| `skiss.css` | The look of the app |
| `skiss.js` | The app itself |
| `sw.js` | Lets Skiss open and work offline, and picks up updates |
| `manifest.webmanifest` | App name, colours and icons, used when Skiss is installed |
| `icons/` | App icons |
| `src/` | The app code split into readable parts, for future changes. Skiss doesn't need this folder to run. |
| `.nojekyll` | Tells GitHub Pages to serve the files exactly as they are |

---

## Put Skiss on GitHub Pages (free)

You only need a web browser. Allow about 15 minutes the first time.

1. **Create an account** at github.com, then turn on two-factor sign-in (Settings › Password and authentication).
2. **Create a repository:** click **+** › **New repository**, name it `skiss`, choose **Public**, tick **Add a README file**, then click **Create repository**.
   - GitHub Pages is free for public repositories. Anyone could read the app's code, but nobody can see drawings, which stay on each device.
3. **Upload the files:** unzip this folder on your computer. In the repository, click **Add file › Upload files**, drag in **everything inside the folder** (including the `icons` and `src` folders), then click **Commit changes**.
   - If GitHub asks whether to replace `README.md`, say yes.
   - `.nojekyll` may be hidden on your computer. Skiss works without it.
4. **Turn on Pages:** go to **Settings › Pages**. Under "Build and deployment", choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
5. **Get your link:** after a minute or two, refresh the Pages screen. Your link looks like `https://YOUR-USERNAME.github.io/skiss/`.
6. **Check it yourself first:** open the link on your phone, install it (below), draw something, close it and reopen it.

---

## Install on a phone or tablet

- **Android (phones and tablets):** open the link in **Chrome**. Tap **Install** when it's offered, or the **⋮** menu › **Install app**. Skiss gets its own icon and opens full screen.
- **iPhone and iPad:** open the link in **Safari**, tap **Share**, then **Add to Home Screen**.
- **Computer:** in Chrome or Edge, click the install icon in the address bar.

A Samsung S Pen, Apple Pencil or other active stylus gives pressure-sensitive lines. When a stylus is in use, one finger moves the page and only the pen draws, so your palm won't leave marks.

---

## Send it to testers

Send your link and the install steps above. Ask testers to tap **Feedback** on the Skiss home screen. It copies their notes together with their device details and any recent errors.

If you'd like testers to email feedback directly, open `skiss.js` (on GitHub, open the file and click the pencil icon), find `const FEEDBACK_EMAIL='';` near the top, put your address between the quotes, and click **Commit changes**.

### What to ask testers to try

1. **Layers:** open the Beetle study sample and the Layers panel. Hide the Colour layer, change its blend mode to Multiply, merge Line art down, then undo.
2. **Brushes:** tap the brush name to open the library and try charcoal, crayon, airbrush, fur and grass. With a stylus, try **Pen pressure** Light, Normal and Firm.
3. **Colouring under line art:** draw closed shapes on one layer, add a layer underneath, and use Fill. It stops at lines on every layer.
4. **Insert:** place a photo, a shape and a sticker. Move, resize, turn and flip each before tapping **Place**. Then lasso part of a drawing and save it as a sticker.
5. **Cut files:**
   - **Colours** on the sample should give 3 files: black, red and white.
   - **Shadow box** should give one framed sheet per layer, and warn about pieces that would fall out.
   - Open the DXF files in Silhouette Studio and check the size with the ruler.
6. **Phones:** two-finger tap to undo, three-finger tap to redo, pinch to zoom.
7. **Offline:** turn on flight mode and open Skiss. It should still work.
8. **Remove background (new):** insert a photo of an object on a plain background, such as a mug on a table or a logo on white, and tap **Remove background**. Check the edges look clean. Tap any leftover areas, try **Strength**, and use Undo. Then tap **Place** and export a **PNG with transparent background** to check it.
9. **Rubber › Tap colour (new):** fill a shape, choose the Rubber, switch to **Tap colour** and tap the fill. It should disappear and leave the outline. Try it on a photo you've already placed.
10. **Fixes to confirm:** tap a drawing's *name* in the gallery to open it. Open Cut files and use Undo.
11. **Border (new in 0.6.2):** open the Beetle sample, go to **Cut files › Colours**, tap **Border** and try 1, 2 and 5 mm in a few colours. Download the DXF and check the Border file opens in Silhouette Studio, sitting round the outside of the design.
12. **Mirror for iron-on (new):** turn it on, download, and check in Silhouette Studio that the design is flipped. Turn it off and check it's the right way round again.
15. **Eyedropper (new in 0.6.4):** pick a colour from a fill, a line and a photo you've placed. Check Skiss goes back to your tool afterwards. On a computer, try **Alt+click** with the brush.
16. **Turn the page (new):** twist two fingers on a phone or tablet, or press **R** on a computer. Draw a few strokes on the turned page and check they land under your finger or pen, then tap the angle to straighten.
17. **Lasso and text (new):** write some text, lasso it with a drawing next to it, then move and resize the selection. Tap the text with the Text tool and check you can still edit it.
18. **Sharp close-ups (new, computers and tablets):** zoom right in on a line and on some text, stop, and check they become crisp after a moment.
14. **Layer order (new in 0.6.3):** in the Beetle sample's **Colours**, move a colour down with **↓** and check the file numbers and the Read me follow the new order. Weed a test piece with fine lines both ways round and note which is easier.
13. **Dark background (new):** insert a picture of a black shape on a dark background, tap **Remove background** and lower **Strength** to 1–3 until only the background goes.

---

## Cut files for Silhouette and other cutters

Tap **Cut files** (the scissors). Red and coloured lines on the page show exactly what will be cut.

| Type | What you get | Good for |
|---|---|---|
| **Outline** | One cut around solid shapes. Rubbed-out areas become holes. | Single-colour decals and stencils |
| **Colours** | Skiss finds 2–6 colours and makes one cut file per colour. Add a **Border** for an outline layer underneath. | Layered vinyl |
| **Layers** | One cut file per visible Skiss layer | When you've already put each colour on its own layer |
| **Shadow box** | One sheet per layer, each with a frame border | Layered papercraft shadow boxes |
| **Pen line** | Follows the centre of your pen strokes | Silhouette sketch pens |

- **Stacked or side by side** (Colours and Layers):
  - **Stacked:** each colour runs underneath the ones above it, so no gaps show.
  - **Side by side:** colours meet edge to edge, with a small **overlap** you can set.
- **Registration marks** put three small squares in the same place on every file. Line them up when layering, then peel them away.
- **Width** sets the finished size in centimetres. Every file in a set has the same size and origin, so they line up.
- **DXF** opens in the free Silhouette Studio Basic Edition (File › Open). **SVG** needs Designer Edition or higher, and also works in Cricut Design Space and most design apps.
- Multi-file exports come as a **zip** with a **Read me.txt** that lists the stacking order and colours.
- **Shadow box warnings** name any piece that isn't joined to the frame. Join it with a small bridge, or it will fall out when cut.

---

## Releasing an update

1. Change the version in **both** places so they match:
   - `skiss.js`, near the top: `const VERSION='0.6.4';`
   - `sw.js`: `const VERSION = 'skiss-0.6.4';`
2. Upload the changed files again (**Add file › Upload files**, then **Commit changes**).
3. Within a few minutes, testers who open Skiss see "A new version of Skiss is ready" with a **Reload** button.

To change the code, edit the parts in `src/` and run `sh src/build.sh` to rebuild `skiss.js`. Or edit `skiss.js` directly for small fixes.

---

## Known limits in 0.6.4

- **Remove background works by colour, not AI.** It's best on plain or evenly lit backgrounds. Busy backgrounds, or a subject the same colour as its background, need a few extra taps or a lower Strength. Spaces enclosed by the subject stay until you tap them.
- **Glowing artwork:** a soft glow round a dark subject is treated as part of the subject, so details hidden in the glow (teeth, small scales) can merge. Detail smaller than about 1.5 mm at the cut size is too small to cut and weed. Enlarge it in the drawing first.
- **Mirror for iron-on** flips the downloaded files only. The preview on screen stays the right way round.
- **Remove background is offered while placing a picture.** For a picture already placed, use **Rubber › Tap colour**.
- **Layers per device:** up to 8 on phones and other low-memory devices, and up to 16 on computers and larger tablets.
- **The Hand text style** uses each device's own handwriting font, so it looks different on Android, iPhone and computers.
- **Drawings with lasso moves stay as pictures.** A lasso move becomes part of the picture, apart from text, which stays editable. Turning or flipping a selection with text in it makes the text part of the picture too.
- **Sharp close-ups:**
  - **Phones** keep the normal view, to save memory.
  - **Very old drawings:** fills in drawings from version 0.3 stay at the normal sharpness.
- **Drawings don't sync between devices.** That's by design, because nothing is uploaded. Use **Back up** and restore to move them.
- **The Colours vectoriser** works best on drawings with flat colour. With photos, choose a clear image with few colours. It removes slivers narrower than about 0.8 mm, which a cutter can't weed anyway.
- **Drawings don't sync between devices.** Use **Back up** to save a file, and restore it on another device.
- **Paper guides** (grid, dots, lines) are not included in exports.
- **Drawings from 0.3 open as a single layer.** Images and stickers are copied into each drawing that uses them.
