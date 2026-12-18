# OFFBEAT · Do You Know Ball?

Offline streetball trivia prototype. Run from this folder with
`python3 -m http.server 4187 --bind 127.0.0.1` and visit http://127.0.0.1:4187/.
Use a current WebGL 2 browser. Fonts and Three.js 0.180.0 are local.

Daily solo rotates six curated boards at midnight Toronto time. Each made shot
scores two points. A miss gives the opponent two. A repeated play is allowed.
Local 1v1 alternates seven shots per person on one device. Choose a category
on shots 2 and 5. Spin for letters on shots 3 and 6. Tied matches end in a draw.
All answers are typed. Help pauses the clock.

The 42 answers ship in the
client for offline play. No secure rankings, analytics, accounts or online rooms.
File and localhost shares contain scores only. A hosted build adds its URL.
For the real-time game, see [Blacktop](../studio/engineering/blacktop/README.md).

Run tests from here with `node --test tests/*.js`. For a portable HTML file:

```sh
npx --yes esbuild@0.28.2 game.js --bundle --minify --alias:three=./vendor/three.module.min.js --outfile=/tmp/offbeat-court.js
node bundle.mjs /tmp/offbeat-court.js /tmp/Do-You-Know-Ball.html
```
