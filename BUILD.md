# Build Do You Know Ball

With Node.js 22 or newer and npm installed, run this from a fresh clone at the repository root.

```sh
node build.cjs
```

The command installs the locked development tools with npm ci and builds the game. The first build needs access to the npm registry. The static output directory is **dist/**. Serve only that directory. Gameplay runs entirely in the browser with WebGL 2. There are no runtime services or credentials.

For local iteration, run `npm run build` in `studio/engineering/blacktop` after the initial install. That also refreshes the standalone offline review file `Blacktop.html`. The review file supports the local test harness. The public build excludes it.
