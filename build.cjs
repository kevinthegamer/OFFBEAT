// From the repository root: node build.cjs
const {execFileSync} = require('node:child_process')
const path = require('node:path')
const cwd = path.join(__dirname, 'studio', 'engineering', 'blacktop')
const options = {cwd, stdio:'inherit'}
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
execFileSync(npm, ['ci','--ignore-scripts','--no-audit','--no-fund'], {...options,shell:process.platform === 'win32'})
execFileSync(process.execPath, ['build-game.cjs'], options)
