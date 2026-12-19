# Skiss

Skiss is a sketching app for portraits, characters, animals and insects. It runs in the phone's browser and installs to the home screen like an app. Drawings are stored only on the device that made them.

Version: 0.3.0 (test)

## What's in this folder

| File | What it does |
|---|---|
| `index.html` | The whole app: gallery, editor and drawing tools |
| `sw.js` | Lets the app open and work offline, and picks up updates |
| `manifest.webmanifest` | The app's name, colours and icons, used when it's installed |
| `icons/` | App icons for phones and browsers |
| `.nojekyll` | Tells GitHub Pages to serve the files exactly as they are |
| `README.md` | This guide |

## Before you publish: set your feedback email (optional)

Testers can always copy their feedback and send it to you. If you also want an **Email** button in the feedback screen:

1. Open `index.html` (on GitHub, open the file and click the pencil icon to edit it).
2. Near the top of the script, find this line:
   `const FEEDBACK_EMAIL='';`
3. Put your address between the quotes, for example `const FEEDBACK_EMAIL='you@example.com';`
4. Save (on GitHub, click **Commit changes**).

## Publish it on GitHub Pages (free)

You only need a web browser.

1. Sign in to GitHub. If you're new, create a free account and turn on two-factor sign-in.
2. Click **New repository**. Name it `skiss`, choose **Public** and tick **Add a README file**. Click **Create repository**.
3. Click **Add file › Upload files**. Unzip the Skiss folder on your computer, then drag **everything inside it** (including the `icons` folder) into the upload area. Click **Commit changes**.
4. Go to **Settings › Pages**. Under "Build and deployment", choose **Deploy from a branch**, pick the **main** branch and the **/ (root)** folder, and click **Save**.
5. Wait a minute or two and refresh. Your link appears at the top of the Pages screen. It looks like `https://YOUR-USERNAME.github.io/skiss/`.
6. Open the link on your own phone first and check it works.

If your computer hides files that start with a dot, `.nojekyll` may not upload. That's fine, because the app still works without it.

## Send it to your testers

Send them the link and these steps:

- **iPhone or iPad:** open the link in **Safari**, tap the **Share** button, then **Add to Home Screen**. Open Skiss from the new icon.
- **Android:** open the link in **Chrome**, tap **Install** when it's offered (or the ⋮ menu › **Install app**). Open Skiss from the new icon.
- To send feedback, tap **Feedback** on the Skiss home screen. Device details are added automatically.
- Drawings stay on the tester's phone. Before deleting the app, use **Back up** to save a backup file.

Things worth asking testers to try:

- Draw a face using **Mirror**, then colour it in with **Fill**.
- Zoom in with two fingers to draw small details such as eyes or insect legs.
- Two-finger tap to undo and three-finger tap to redo.
- **Save image** to Photos, or share it to WhatsApp.
- Turn on flight mode and open Skiss. It should still work.
- **Lasso:** draw a loop around part of a drawing, then drag it, resize it with the corner dot, turn it with the top dot, flip or duplicate it.
- **Text:** tap to add a label or speech, tap it again to edit, drag it to move it.
- **Trace a photo:** load a photo, drag or pinch it into place, switch to **Outline**, and trace over it.

## Releasing an update

1. Change the version number in **both** places so it matches:
   - `index.html`: `const VERSION='0.3.0';`
   - `sw.js`: `const VERSION = 'skiss-0.3.0';`
2. Upload the changed files to the repository again (**Add file › Upload files**, then **Commit changes**).
3. Within a few minutes, testers who open Skiss see a message saying a new version is ready, with a **Reload** button.

## What's new in 0.3.0: cut files for vinyl cutters

Tap **Cut file** (the scissors) in a drawing. Red lines on the page show exactly what will be cut.

- **Cut outline** traces the edge of your drawing, like a sticker or vinyl decal. Use the rubber to make holes, such as eyes or gaps between letters.
  - **My drawing / Photo:** trace your own drawing, or the photo you loaded with Trace photo.
  - **Threshold:** higher picks up fainter marks (or, for a photo, lighter areas).
  - **Smooth:** higher gives fewer, smoother curves, which cut more cleanly.
  - **Ignore specks:** removes tiny bits that would be fiddly to weed.
  - **Cut holes:** turn off to cut only the outer silhouette.
  - Square corners come out slightly rounded at higher **Smooth** settings. Set Smooth to 0 for sharp corners.
- **Trace to lines** (in the Photo panel) turns a photo's outlines into pencil lines you can edit. Then use Cut file › Pen line to send them to a sketch pen.
- **Pen line** follows the centre of your pencil and pen strokes, for Silhouette sketch pens. Rubber, fill, lasso moves and text aren't included.
- **Width** sets the finished size in centimetres. The height follows automatically.
- **DXF** opens in the free Silhouette Studio Basic Edition (File › Open). **SVG** needs Designer Edition or higher, and also works in Cricut Design Space and most design apps.
- After opening a DXF in Silhouette Studio, check the size with the ruler. If it doesn't match, look at the DXF import settings in Silhouette's Preferences.

## What came in 0.2.0

- **Lasso:** select part of a drawing to move, resize, turn, flip, duplicate or delete it.
- **Text:** four styles (Sans, Serif, Hand and Bold). Tap to type, tap to edit, drag to move.
- **Better tracing:** the photo is saved with the drawing. Position it by dragging, pinching or twisting, flip it, and show it as Photo, B&W or Outline.

## Known limits

- No layers yet. They're planned next, along with an eyedropper and page rotation.
- The **Hand** text style uses each device's own handwriting font, so it looks different on iPhone, Android and computers.
- Something moved with the lasso becomes part of the picture, so text moved with the lasso can't be edited afterwards. Drag text with the Text tool to keep it editable.
- Lines soften when zoomed in past about 300%.
- Drawings don't sync between devices. Use **Back up** and restore to move them.
