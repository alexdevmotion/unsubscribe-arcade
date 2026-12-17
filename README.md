# Unsubscribe!

[**▶ Play now in your browser**](https://alexdevmotion.github.io/unsubscribe-arcade/)

[**Download the offline game**](https://github.com/alexdevmotion/unsubscribe-arcade/releases/latest/download/Unsubscribe.html) · [Watch gameplay](https://github.com/alexdevmotion/unsubscribe-arcade/releases/latest/download/Unsubscribe.mp4)

![Pip and Dot flee the inbox in their flying bakery van.](docs/cover.webp)

**The Battle for Sunday** is an arcade game for one or two people on the same screen. Pip ordered a donut for Gran’s birthday. The free delivery trial charged him every Sunday for the next 400 years. The cancel button is in orbit.

Fly with Pip and Dot through the Inbox, the Cloud and the Paywall. Each sector has three enemy formations, a dodge-only rush and a meeting with management. Beat all 15 waves to free the weekend. Then bank the score or try another cycle with a new policy.

## Play

Open the standalone HTML file in a current desktop or mobile browser. Everything runs locally. No account or network connection is needed after download.

| Action | Keyboard | Mouse or touch | Standard controller |
| --- | --- | --- | --- |
| Steer | A / D or left / right | Move the mouse or drag | Left stick or D-pad |
| Do Not Disturb | Space or Enter | Tap the charged meter | A |
| Select | Arrows and Enter | Click or tap | D-pad and A |
| Pick a perk | 1, 2 or 3 | Click or tap a perk | D-pad and A |
| Pause or resume | P or Esc | Pause button | Start |
| Back | Esc | On-screen buttons | B |
| Mute | M | Speaker or Settings | Settings |

For **local co-op**, Pip uses A / D and Dot uses the arrow keys. You can also drag each ship with a separate finger. With one controller, Dot takes the controller and Pip uses the keyboard. With two controllers, each player gets one. Controller availability depends on the browser and device.

Hold the corresponding Shift key for precise steering. Firing is automatic. Reduced motion is available in Settings and follows the device preference on first launch.

![Two pilots share the screen during Private Browsing, the ninth wave.](docs/the-cloud.webp)

## Getting through billing

- Catch the pink donuts. They power up both ships through six glaze levels, from one shot to a nine-shot fan.
- Keep the streak alive for a score multiplier of up to 5×. Finish a wave without losing a heart for a flawless bonus.
- Dodge red alerts, incoming ads, diving apps and marked scan lanes. When the meter is full, **Do Not Disturb** clears the screen of spam, hurts nearby troublemakers and grants a short reprieve.
- In the dodge-only rushes the ships stop firing. Follow the moving trail of treats.
- A heart can bring a partner back mid-wave. Otherwise, a downed pilot rejoins on the next wave if the other pilot survives.
- Five perk choices carry through the campaign. In overtime, watch for sponsored posts, bouncing alerts or a flash sale with faster spam and double donut points.

The top five scores and preferences stay in local browser storage. When storage is disabled they last only until the game closes.

## Development

Use Node.js 20 or newer and npm.

```sh
npm ci
npm start
```

Open [the local game](http://127.0.0.1:4174). The development server bundles the current source on each refresh. Use `npm start -- --port 8080` to choose another port.

| Command | Result |
| --- | --- |
| `npm test` | Runs gameplay, input, persistence, offline packaging and responsive rendering tests |
| `npm run build` | Writes the self-contained game to `dist/index.html` and font notices to `dist/FONT-LICENSES.txt` |
| `npm run preview:art -- 1280 720` | Renders sample screens to `.preview/` using a native Canvas implementation |
| `node tools/nebula.mjs` | Regenerates the procedural nebula image |

The action runs at a fixed 120 simulation steps per second. Rendering and sound use separate clocks. The campaign tests steer through all 15 waves with one pilot and with two, using the same movement and special controls as a player.

## Art and audio

The on-screen characters, ship parts, layered scenery and effects are drawn in Canvas. The comic panels are documented in the [illustration notes](docs/illustrations.md). Web Audio synthesizes the music and effects. Bungee, Nunito Sans and Space Mono are bundled through Fontsource under the SIL Open Font License. Full font notices are included inside the offline HTML.
