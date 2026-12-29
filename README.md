![Good Boi: a dog in your browser, or on your Mac desktop](og.png)

A golden retriever in a painted meadow who runs to your cursor, watches the butterflies, sits, rolls and naps, while the light follows your time of day, or your mood.

A [Maybe Machine](https://maybemachines.com) by [Ravi Popat](https://ravipopat.info).

## Two ways to have him

**In your browser.** [Open Good Boi](https://dinefining.github.io/good-boi/) and keep a small to-do list beside him. It stays in your browser, even after you close it. Pin the tab to keep him close: right-click the tab and choose Pin.

**On your desktop.** A Mac wallpaper that sits behind your windows and icons, with a small dog in the menu bar for light, quality and power saving. It draws less on battery and stops when the desktop is covered.

- Needs macOS 14 or later. [Download Good-Boi-app.zip](https://github.com/dinefining/good-boi/releases/latest/download/Good-Boi-app.zip), unzip it and move Good Boi to Applications.
- It isn't notarised by Apple, so the first time macOS will ask you to allow it in System Settings, Privacy & Security.

If you like him, you can [buy him a treat](https://ko-fi.com/dinefining).

## Privacy

Good Boi collects nothing. There are no accounts, no analytics and no tracking. Your to-do list is saved in your own browser's storage and never leaves your computer.

## Build it yourself

- **Browser:** plain JavaScript with no build step. Start `python3 -m http.server` in this folder and open `http://localhost:8000`.
- **Mac app:** run `mac/build.sh`, or open `mac/GoodBoi.xcodeproj` in Xcode.

## Credits

- **Golden retriever model:** [Golden Retriever](https://grab3d.com/models/animals/golden-retriever/) by Grab3D, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Reshaped, recoloured and repainted here.
- **Movement:** 3D models by [Feral Motion](https://feralmotion.itch.io/labrador). His walk, trot, run, sit and lie are adapted from their Labrador. Their original files are not included.
- **Roll:** adapted from [Animated Dog Sits Rolls Over Shake Paw](https://sketchfab.com/3d-models/animated-dog-sits-rolls-over-shake-paw-d9020159339145e6b9ecd5f3d830830f) by [LasquetiSpice](https://sketchfab.com/LasquetiSpice), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Retimed and fitted to a different dog.
- **Title font:** [Freckle Face](https://fonts.google.com/specimen/Freckle+Face) by Astigmatic, [SIL Open Font License 1.1](fonts/OFL.txt).
- **Rendering:** [three.js](https://threejs.org), MIT licence.

## Licence

The code is under the [MIT licence](LICENSE) and is provided as is, without warranty. The dog model, movements, roll and font keep the licences listed in the credits.
