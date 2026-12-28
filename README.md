# Good Boi

A golden retriever in a painted meadow that lives on your Mac desktop. He runs to your cursor, watches the butterflies, sits, rolls and naps, and the light follows your time of day.

A [Maybe Machine](https://maybemachines.com) by [Ravi Popat](https://ravipopat.info).

![Good Boi](og.png)

## Mac wallpaper

Needs macOS 14 or later. Download `Good-Boi-app.zip` from [Releases](https://github.com/dinefining/good-boi/releases), unzip it and move Good Boi to Applications. The first time, macOS will ask you to allow it in System Settings, Privacy & Security.

To build it yourself, run `mac/build.sh` or open `mac/GoodBoy.xcodeproj` in Xcode.

Good Boi sits behind your windows and icons, with a small dog in the menu bar for light, quality and power saving. It draws less on battery and stops when the desktop is covered.

## In the browser

[dinefining.github.io/good-boi](https://dinefining.github.io/good-boi/)

Plain JavaScript with no build step. To run it locally, start `python3 -m http.server` in this folder and open `http://localhost:8000`.

## Credits

- **Golden retriever model:** [Golden Retriever](https://grab3d.com/models/animals/golden-retriever/) by Grab3D, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Reshaped, recoloured and repainted here.
- **Movement:** 3D models by [Feral Motion](https://feralmotion.itch.io/labrador). His walk, trot, run, sit and lie are adapted from their Labrador. Their original files are not included.
- **Roll:** adapted from [Animated Dog Sits Rolls Over Shake Paw](https://sketchfab.com/3d-models/animated-dog-sits-rolls-over-shake-paw-d9020159339145e6b9ecd5f3d830830f) by [LasquetiSpice](https://sketchfab.com/LasquetiSpice), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Retimed and fitted to a different dog.
- **Rendering:** [three.js](https://threejs.org), MIT licence.
