"""Build the native launch images for the iOS and Android shells.

Re-run after editing this file:

    python3 scripts/build-native-splash.py

Writes 19 files in place, over three separate launch surfaces:

  1. `ios/.../Splash.imageset/*` (3 files) — the whole iOS launch image,
     shown through LaunchScreen.storyboard with `scaleAspectFill`.
  2. `android/.../drawable{,-port,-land}-*/splash.png` (11 files) — the
     legacy Capacitor full-screen drawable.
  3. `android/.../drawable-*dpi/splash_icon.png` (5 files) — the *icon* for
     androidx core-splashscreen, which is what Android actually draws. It
     feeds `windowSplashScreenAnimatedIcon` in `values/styles.xml`, which the
     library turns into the compat window background below API 31 and maps
     onto the platform's system splash screen from API 31 up.

Surfaces 1 and 2 are full-screen compositions; surface 3 is an icon on the
system's own geometry, so it does NOT share their proportions — see
SPLASH_ICON_* below.

Pixel sizes for surfaces 1 and 2 are fixed by the Capacitor template and are
NOT derived from anything here; the script only repaints them.

Source artwork is the A3 paper lantern (#1658),
`scripts/native/art/lantern-a3.png`: a transparent raster of
`public/brand/futari-lantern.svg` produced by `scripts/native/build-native-icons.mjs` (run that first after
changing the artwork).

Composition (see #1238, #2006):
  - ground: #efe4db, the same value as `capacitor.config.ts`
    `android.backgroundColor` and `colors.xml` `splash_background`;
  - the lantern, centred, one scale, no separate portrait / landscape
    artwork.

The two size factors below differ only because the platforms scale the bitmap
differently. Both target the same on-screen result: the lantern stands at
roughly a third of the screen's shorter edge on a modern phone. Deriving one
factor from the other is not possible — see the comments on each.
"""

import os
import sys

from PIL import Image

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MASTER = 'scripts/native/art/lantern-a3.png'

TARGET_BG = (239, 228, 219)     # #efe4db

# Android paints the drawable as the launch window's background, which is
# stretched to fill the window. So a fraction of the image maps 1:1 onto the
# same fraction of the screen. The factor is the lantern's height.
ANDROID_FACTOR = 0.36

# iOS shows the square asset through LaunchScreen.storyboard with
# `scaleAspectFill`, so a 19.5:9 phone crops away everything outside the
# centre ~46% of the square's width and magnifies what is left by H/2732.
# 0.167 is 0.36 divided back through that magnification.
IOS_FACTOR = 0.167

ANDROID = [
    ('android/app/src/main/res/drawable/splash.png', 480, 320),
    ('android/app/src/main/res/drawable-port-mdpi/splash.png', 320, 480),
    ('android/app/src/main/res/drawable-port-hdpi/splash.png', 480, 800),
    ('android/app/src/main/res/drawable-port-xhdpi/splash.png', 720, 1280),
    ('android/app/src/main/res/drawable-port-xxhdpi/splash.png', 960, 1600),
    ('android/app/src/main/res/drawable-port-xxxhdpi/splash.png', 1280, 1920),
    ('android/app/src/main/res/drawable-land-mdpi/splash.png', 480, 320),
    ('android/app/src/main/res/drawable-land-hdpi/splash.png', 800, 480),
    ('android/app/src/main/res/drawable-land-xhdpi/splash.png', 1280, 720),
    ('android/app/src/main/res/drawable-land-xxhdpi/splash.png', 1600, 960),
    ('android/app/src/main/res/drawable-land-xxxhdpi/splash.png', 1920, 1280),
]

IOS = [
    ('ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732.png', 2732, 2732),
    ('ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732-1.png', 2732, 2732),
    ('ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732-2.png', 2732, 2732),
]

# --- system splash icon (androidx core-splashscreen + Android 12 system splash) ---
#
# This surface has its own geometry and the full-screen ratio above does not
# apply. Both paths agree on it, so one asset serves both:
#   - core-splashscreen `drawable-v23/compat_splash_screen_no_icon_background`
#     draws the icon in a 288dp box, then strokes a 410dp oval with a 109dp
#     border in the background colour — leaving a 192dp hole;
#   - the Android 12+ system splash uses the same 288dp canvas / 192dp visible
#     circle for an icon with no icon-background colour.
# So the artwork has to fit a centred circle of 2/3 the canvas.
SPLASH_ICON_CANVAS_DP = 288
# The lantern's bounding circle has a radius of ~0.52 of its height, so a
# 144dp lantern needs ~150dp of the 192dp circle.
SPLASH_ICON_MARK_DP = 144
# The icon is painted on an opaque #efe4db ground rather than a transparent
# one, on purpose: it is the same colour as `windowSplashScreenBackground`, so
# it is invisible whether or not the platform actually applies the circular
# mask. The coupling is the catch — change `windowSplashScreenBackground` in
# values/styles.xml without re-running this script and a square (or disc)
# appears behind the mark. Nothing fails; it just looks wrong on a cold start.
SPLASH_ICON_DENSITIES = [
    ('mdpi', 1.0),
    ('hdpi', 1.5),
    ('xhdpi', 2.0),
    ('xxhdpi', 3.0),
    ('xxxhdpi', 4.0),
]


def compose(logo, size, height):
    """Centre the lantern, scaled to `height` px, on a #efe4db canvas."""
    width = int(round(logo.width * height / logo.height))
    mark = logo.resize((width, height), Image.LANCZOS)
    canvas = Image.new('RGB', size, TARGET_BG)
    canvas.paste(mark, ((size[0] - width) // 2, (size[1] - height) // 2), mark)
    return canvas


def main():
    logo = Image.open(os.path.join(REPO, MASTER)).convert('RGBA')
    logo = logo.crop(logo.getchannel('A').getbbox())
    for group, factor in ((ANDROID, ANDROID_FACTOR), (IOS, IOS_FACTOR)):
        for rel, w, h in group:
            mark_px = int(round(factor * min(w, h)))
            compose(logo, (w, h), mark_px).save(
                os.path.join(REPO, rel), 'PNG', optimize=True)
            print(f'{rel}  {w}x{h}  lantern {mark_px}px')
    for bucket, density in SPLASH_ICON_DENSITIES:
        rel = f'android/app/src/main/res/drawable-{bucket}/splash_icon.png'
        path = os.path.join(REPO, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        canvas_px = int(round(SPLASH_ICON_CANVAS_DP * density))
        mark_px = int(round(SPLASH_ICON_MARK_DP * density))
        icon = compose(logo, (canvas_px, canvas_px), mark_px)
        icon.save(path, 'PNG', optimize=True)
        print(f'{rel}  {icon.width}x{icon.height}  '
              f'lantern {mark_px}px')


if __name__ == '__main__':
    sys.exit(main())
