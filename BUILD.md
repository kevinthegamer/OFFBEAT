# Build Do You Know Ball

With Node.js 22 or newer and npm installed, run this from a fresh clone at the repository root.

```sh
node build.cjs
```

The command installs the locked development tools with npm ci and builds the game. The first build needs access to the npm registry. The static output directory is **dist/**. Serve only that directory. Gameplay runs entirely in the browser with WebGL 2. There are no runtime services or credentials.

For local iteration, run `npm run build` in `studio/engineering/blacktop` after the initial install. That also refreshes the standalone offline review file `Blacktop.html`. The review file supports the local test harness. The public build excludes it.

## Sharing

Once the public address is known, set `PUBLIC_URL` to the complete HTTPS directory URL, including any subdirectory, when running `node build.cjs`. The build uses this for absolute Open Graph and X image links. Without it the local build uses relative paths. Verify the public URL and the corresponding `share.jpg` return successfully before sharing.

The feedback link has one configuration value, `FEEDBACK_URL`, in `studio/engineering/blacktop/tipoff.js`. Update it when moving the issue tracker. The 1200 × 630 image comes from the game. To refresh it after changing the art, run `node capture-card.cjs` from that folder with Chrome installed, then rebuild.
