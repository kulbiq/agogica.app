# Troubleshooting

## My DAW doesn't show Composer, or shows an old version

Quit the DAW completely and start it again after installing or updating.
Some DAWs keep the old plugin loaded until then (Dorico keeps the old plugin loaded until its audio engine quits).

## Composer is already open

Only one Composer editor window is active at a time.
When another Composer window is already open, a window shows "Composer is already open" with **Open here anyway**.
Click **Open here anyway** to bring the editor to that window.

![Another window shows Composer is already open with the Open here anyway button.](shot:docs-already-open)

## Removing Composer

Delete `Composer.vst3` (and on macOS, `Composer.component`) from the plugin folders listed in [Getting started](/composer/docs/getting-started).
