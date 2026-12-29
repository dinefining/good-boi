#!/bin/sh
# Makes the zip to upload to the Chrome Web Store, Firefox Add-ons and Edge Add-ons (the same file works for all three).
cd "$(dirname "$0")"
rm -f good-boi-extension.zip
zip -qr good-boi-extension.zip manifest.json newtab.html newtab.css icons
echo "Made extension/good-boi-extension.zip"
