# The stage

Every Composer window shows the whole ensemble: the room, the **Listener** and all **Players**.
Each instance of Composer on an instrument track represents a player, and moving any player from any window writes that player's own track's parameters so automation lands on the right track.

## Top bar

- **Output**: Switch between **Stereo** and **Binaural** for the whole project (see [Sound](/composer/docs/sound)).
- **Scene**: Pick from chips A to H.
An empty scene is drawn dashed and starts as a copy of the current layout.
- **Room**: Use `-` and `+` to set the room size from 5 to 50 m in steps of 5 m.
- **Settings**: Open the settings popover from the sliders icon at the right.

## Players and the listener

The **Players** list on the left starts with a header showing "Players", the player count and a **Select** button.
The **Listener** row appears first, followed by one row per player with its instrument icon, name, a **This track** tag on the window's own track, and a level meter.
A player made of several tracks shows the number of tracks and can be expanded to list them.

![The Players list shows the Horns player expanded into its two tracks.](shot:docs-players)

Select a row to open **Edit player**, where you can adjust:

- **Name**: Edit the player name (you can also double-click a name in the list or press F2).
- **Icon**: Choose **Auto** to pick an icon from the track names, or pick one of 13 instrument icons.
- **Tracks**: View the player's tracks with a **Split off** button for each track, or click **Add a track**.
- **Done**: Close **Edit player**.

Player names come from your DAW's track names where the host sends them (VST3 in Ableton Live, REAPER and Cubase).
Dorico sends generic names ("Track N"), MuseScore sends none ("Player N"), and Audio Units have no track names, so name those players yourself.

To combine tracks that play as one (for example Horn 1 and Horn 2, or a piano's two hands), click **Select** to show checkboxes, choose the players and click **Merge**.
They become one player with the first player's place, name and icon.

## Map views and tools

The toolbar above the map switches between **Grid**, **Azimuth** and **3D**.
It also provides the **Select** and **Drag** pointer modes, **Fit** (which appears when zoomed in) and **Audience** at the right.

- **Grid**: Displays the room in metres with 1 m and 5 m lines and a 5 m scale bar.
Drag players to place them.
Use W, A, S and D to move the listener, arrow keys to move the selected players, Shift for 1 m steps, and the mouse wheel to zoom.
Shift-click selects several players, and Shift-drag or the **Select** tool selects in a rectangle.
In **Binaural**, Q and E turn the listener and R faces it front.
- **Azimuth**: Shows a degree circle around the listener (0 degrees straight ahead, with labels every 30 degrees) and a dashed line to the selected player.
- **3D**: Places you at the listener's seat in the room with floorboards, walls, players seated at music stands with name pins, distance arcs at 3, 5 and 10 m, and a minimap.
Use W, A, S and D to walk, hold Shift to move faster, drag to look around, press R to face front, press Space to stand up or sit down, and press Esc to return to the map.
- **Audience**: Toggle **Audience** to paint seats onto the floor plan with **Paint**, remove them with **Erase**, or select them with **Select**.

![The 3D view shows players seated with name pins from the listener's seat.](shot:docs-room-3d)

## Scenes A-H

A scene is an alternative layout of the whole ensemble: every player's position, the room size and the listener.
Switching scenes stores the current layout and recalls the other one.
An empty scene is drawn dashed and starts as a copy of the current layout.

![Scene B places the players in a ring around the listener.](shot:docs-scenes-b)

## Automation

Positions are ordinary plugin parameters (player X/Y, listener position and direction, room size and output mode), so your DAW can record and play back movement.

## One window at a time

When another Composer window is already open, opening a second window shows "Composer is already open" with an **Open here anyway** button.
