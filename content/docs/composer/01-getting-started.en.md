# Getting started

Agogica Composer places every instrument of your piece in a virtual space, right inside your DAW.
You hear the ensemble from the listener's position with direction and distance.

## What you need

- Windows 10 or 11 (64-bit) with the free Agogica Composer VST3 beta (macOS Apple silicon version with VST3 and Audio Unit is coming soon).
- A DAW that loads VST3 plugins on Windows, or VST3 and Audio Unit on macOS: Dorico, Sibelius, MuseScore Studio, Cubase, Ableton Live, Studio One, Reaper, Bitwig Studio, Logic Pro (macOS, Audio Unit) and others.

## Install and update

Each release is a zip file per platform, downloaded from the [Composer page](/composer).
There is no installer.

### macOS

1. Open the macOS zip, which contains `Composer.vst3` and `Composer.component`.
2. To open a folder by its path, in Finder choose Go > Go to Folder (Shift-Command-G) and paste the path below.
3. Copy `Composer.vst3` to this folder:

   ```
   ~/Library/Audio/Plug-Ins/VST3
   ```

4. Copy `Composer.component` to this folder:

   ```
   ~/Library/Audio/Plug-Ins/Components
   ```

### Windows

1. Open the Windows zip, which contains `Composer.vst3`.
2. To open the folder by its path, paste the path below into the File Explorer address bar.
3. Copy `Composer.vst3` to the standard VST3 folder, which every DAW scans:

   ```
   C:\Program Files\Common Files\VST3
   ```

   Copying into it needs administrator permission, so Windows asks you to confirm.
   If the VST3 folder does not exist there yet, create it.
4. Start the DAW (or run its plugin rescan) so it finds Composer.

Without administrator rights, you can use the per-user folder from Steinberg's VST3 specification instead:

```
%LOCALAPPDATA%\Programs\Common\VST3
```

Create it if it is missing.
Some DAWs do not scan it by default, so add it as a plugin folder in the DAW's plugin settings, or use the standard folder.

### Update

To update, replace the existing files with the newer ones.
Quit your DAW completely and start it again so it loads the updated plugin (Dorico keeps the old plugin loaded until its audio engine quits).

## First steps

1. Insert Composer as an effect on every instrument track: each instance is one player.
2. Open any instance.
Every Composer window shows the whole ensemble, and you can move any player from any window.
Moving a player writes that player's own track's parameters, so automation lands on the right track.
3. Drag the players where they should stand, then play.

![The Composer editor shows the ensemble on the map in Grid view.](shot:docs-editor)

Official releases ask once whether you want to share anonymous usage data, and nothing is sent unless you choose yes.
You can change this at any time with the **Share usage data** switch in **Settings**.

## Sample project

Try Composer with a sample project featuring Gustav Holst, The Planets, Op. 32, I. Mars, the Bringer of War.
It is a full orchestra in 64 tracks, each with Composer already inserted.
It is a MuseScore Studio 4 file (.mscz) using MuseScore's built-in sounds.
Because it is a heavy project, you need a computer with some headroom.
The score transcription is by OpenScore, released as CC0 (public domain).

[Download the sample project (.mscz, 1.7 MB)](/samples/holst-the-planets-mars.mscz)

1. Open it in MuseScore Studio.
2. Open the Composer window on any track (in the mixer, the track's Fx insert).
3. Press play and move players.

Next: [The stage](/composer/docs/the-stage).
