#!/bin/sh
# Builds Good Boi.app without Xcode, using only the Command Line Tools (xcode-select --install).
# Runs on both Apple silicon and Intel Macs.
set -e
cd "$(dirname "$0")"
APP="build/Good Boi.app"
IN="$APP/Contents"
rm -rf build
mkdir -p "$IN/MacOS" "$IN/Resources"
for ARCH in arm64 x86_64; do
  xcrun swiftc -O -swift-version 5 -target "$ARCH-apple-macos14.0" -o "build/$ARCH" GoodBoy/*.swift
done
lipo -create build/arm64 build/x86_64 -output "$IN/MacOS/Good Boi"
rm build/arm64 build/x86_64
cp GoodBoy/Resources/GoodBoy.icns "$IN/Resources/"
cp -R ../index.html ../js ../vendor ../assets "$IN/Resources/"
sed -e 's/$(EXECUTABLE_NAME)/Good Boi/' -e 's/$(PRODUCT_NAME)/Good Boi/' \
  -e 's/$(PRODUCT_BUNDLE_IDENTIFIER)/info.ravipopat.goodboy/' -e 's/$(MARKETING_VERSION)/1.0/' \
  -e 's/$(CURRENT_PROJECT_VERSION)/1/' -e 's/$(MACOSX_DEPLOYMENT_TARGET)/14.0/' \
  GoodBoy/Info.plist > "$IN/Info.plist"
codesign --force --sign - "$APP"
echo "Built mac/$APP"
