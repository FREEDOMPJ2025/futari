// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, it } from 'vitest'

const project = process.cwd()
const ref = 'refs/heads/main'
const push = ['push', 'origin', `HEAD:${ref}`]
let scratch: string
let checkout: string
let remote: string

// Git exports these to hooks and `rebase -x`; inherited, they would redirect
// the fixture's git commands to the caller's repository.
const repoEnv = spawnSync('git', ['rev-parse', '--local-env-vars'], { encoding: 'utf8' }).stdout.trim().split('\n')

function run(cwd: string, command: string, args: string[], skip = '') {
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_CONFIG_GLOBAL: join(scratch, 'global.gitconfig'),
    GIT_TEMPLATE_DIR: join(scratch, 'empty-template'),
    FUTARI_SKIP_PRE_PUSH: skip,
  }
  for (const name of repoEnv) delete env[name]
  const result = spawnSync(command, args, { cwd, env, encoding: 'utf8', timeout: 45_000 })
  if (result.error) throw result.error
  return { status: result.status, out: result.stdout + result.stderr }
}

function ok(cwd: string, command: string, args: string[]) {
  const { status, out } = run(cwd, command, args)
  expect(status, out).toBe(0)
  return out.trim()
}

function commit(name: string) {
  ok(checkout, 'git', ['add', '.'])
  ok(checkout, 'git', ['commit', '-m', name])
  return ok(checkout, 'git', ['rev-parse', 'HEAD'])
}

function remoteHead() {
  return ok(remote, 'git', ['rev-parse', ref])
}

beforeEach(() => {
  scratch = mkdtempSync(join(tmpdir(), 'futari pre-push-'))
  checkout = join(scratch, 'checkout')
  remote = join(scratch, 'remote.git')
  mkdirSync(checkout)
  mkdirSync(remote)
  mkdirSync(join(scratch, 'empty-template'))
  ok(checkout, 'git', ['init', '-b', 'main'])
  ok(checkout, 'git', ['config', 'user.email', 'pre-push@example.invalid'])
  ok(checkout, 'git', ['config', 'user.name', 'Pre-push test'])
  ok(remote, 'git', ['init', '--bare', '-b', 'unused'])
  ok(checkout, 'git', ['remote', 'add', 'origin', remote])
  cpSync(join(project, '.githooks'), join(checkout, '.githooks'), { recursive: true, preserveTimestamps: true })
  writeFileSync(join(checkout, '.gitignore'), 'node_modules/\n')
  const { scripts } = JSON.parse(readFileSync(join(project, 'package.json'), 'utf8'))
  writeFileSync(join(checkout, 'package.json'), JSON.stringify({
    scripts: {
      lint: scripts.lint,
      typecheck: scripts.typecheck,
      'test:quick': scripts['test:quick'],
      'test:ci': scripts['test:ci'],
    },
  }))
  writeFileSync(join(checkout, 'eslint.config.mjs'), 'export default [{}]\n')
  writeFileSync(join(checkout, 'tsconfig.json'), '{"compilerOptions":{"strict":true},"files":["sample.ts"]}\n')
  writeFileSync(join(checkout, 'vitest.config.ci.ts'), 'export default {}\n')
  mkdirSync(join(checkout, '__tests__'))
  writeFileSync(join(checkout, '__tests__/balance.test.ts'), "import { expect, it } from 'vitest'\nit('runs the quick test', () => expect(1).toBe(1))\n")
  writeFileSync(join(checkout, 'sample.ts'), 'export const total: number = 1\n')
  commit('Initial fixture')
})

afterEach(() => {
  rmSync(scratch, { recursive: true, force: true })
})

it('checks opted-in pushes, blocks a real type error, and supports bypass and deletion', () => {
  // With no dependencies and no opt-in, this push still succeeds.
  expect(ok(checkout, 'git', push)).not.toContain('Futari pre-push')
  const original = remoteHead()
  ok(checkout, './.githooks/install', [])
  expect(ok(checkout, './.githooks/install', [])).toContain('already enabled')

  writeFileSync(join(checkout, 'sample.ts'), 'export const total: number = 2\n')
  const valid = commit('Valid change')
  const missing = run(checkout, 'git', push)
  expect(missing.status).toBe(1)
  expect(missing.out).toContain('Run npm ci')
  expect(remoteHead()).toBe(original)

  // Keep ESLint's fixture cache isolated from the actual checkout.
  const sharedModules = join(project, 'node_modules')
  mkdirSync(join(checkout, 'node_modules'))
  for (const entry of ['.bin', 'vitest']) {
    symlinkSync(join(sharedModules, entry), join(checkout, 'node_modules', entry), 'dir')
  }

  expect(ok(checkout, 'git', push)).toContain('1 passed')
  expect(remoteHead()).toBe(valid)

  const brokenJs = join(checkout, 'broken.mjs')
  writeFileSync(brokenJs, 'export const = 1\n')
  commit('Introduce syntax error')
  const lintFailure = run(checkout, 'git', push)
  expect(lintFailure.status).toBe(1)
  expect(lintFailure.out).toContain('Parsing error')
  expect(remoteHead()).toBe(valid)
  rmSync(brokenJs)

  const quickTest = join(checkout, '__tests__/balance.test.ts')
  const passingTest = readFileSync(quickTest, 'utf8')
  writeFileSync(quickTest, passingTest.replace('toBe(1)', 'toBe(2)'))
  commit('Introduce a failing quick test')
  const testFailure = run(checkout, 'git', push)
  expect(testFailure.status).toBe(1)
  expect(testFailure.out).toContain('AssertionError')
  expect(remoteHead()).toBe(valid)
  writeFileSync(quickTest, passingTest)

  writeFileSync(join(checkout, 'sample.ts'), 'export const total: number = "incorrect"\n')
  const invalid = commit('Introduce type error')
  const blocked = run(checkout, 'git', push)
  expect(blocked.status).toBe(1)
  expect(blocked.out).toContain('TS2322')
  expect(remoteHead()).toBe(valid)

  // A working-tree edit cannot mask an error in the commit being pushed.
  writeFileSync(join(checkout, 'sample.ts'), 'export const total: number = 3\n')
  const dirty = run(checkout, 'git', push)
  expect(dirty.status).toBe(1)
  expect(dirty.out).toContain('Commit or stash tracked changes')
  expect(remoteHead()).toBe(valid)

  const otherCommit = run(checkout, 'git', ['push', 'origin', 'HEAD~:refs/heads/other'])
  expect(otherCommit.status).toBe(1)
  expect(otherCommit.out).toContain('Check out the commit')
  expect(run(remote, 'git', ['show-ref', '--verify', 'refs/heads/other']).status).not.toBe(0)

  const skipped = run(checkout, 'git', push, '1')
  expect(skipped.status, skipped.out).toBe(0)
  expect(skipped.out).toContain('skipped')
  expect(remoteHead()).toBe(invalid)
  expect(ok(checkout, 'git', push)).not.toContain('npm run')
  ok(checkout, 'git', ['push', 'origin', `:${ref}`])
  expect(run(remote, 'git', ['show-ref', '--verify', ref]).status).not.toBe(0)

  ok(checkout, 'git', ['config', '--worktree', '--fixed-value', '--unset', 'core.hooksPath', '.githooks'])
  expect(ok(checkout, 'git', push)).not.toContain('Futari pre-push')
  expect(remoteHead()).toBe(invalid)
}, 60_000)

it('enables only the selected linked worktree', () => {
  const linked = join(scratch, 'linked checkout')
  ok(checkout, 'git', ['worktree', 'add', '--detach', linked])
  ok(linked, './.githooks/install', [])
  expect(ok(linked, 'git', ['config', '--worktree', '--get', 'core.hooksPath'])).toBe('.githooks')
  expect(run(checkout, 'git', ['config', '--get', 'core.hooksPath']).status).toBe(1)
  expect(ok(checkout, 'git', push)).not.toContain('Futari pre-push')
  const blocked = run(linked, 'git', ['push', 'origin', 'HEAD:refs/heads/linked'])
  expect(blocked.status).toBe(1)
  expect(blocked.out).toContain('Run npm ci')
})

it('preserves an existing default hook or a custom hooks path', () => {
  mkdirSync(join(checkout, '.git', 'hooks'), { recursive: true })
  const existing = join(checkout, '.git', 'hooks', 'pre-commit')
  const contents = '#!/bin/sh\nexit 0\n'
  writeFileSync(existing, contents, { mode: 0o755 })

  const defaultHook = run(checkout, './.githooks/install', [])
  expect(defaultHook.status).toBe(1)
  expect(defaultHook.out).toContain('existing Git hook')
  expect(readFileSync(existing, 'utf8')).toBe(contents)
  expect(run(checkout, 'git', ['config', '--local', '--get', 'extensions.worktreeConfig']).status).toBe(1)

  ok(checkout, 'git', ['config', '--file', join(scratch, 'global.gitconfig'), 'core.hooksPath', 'personal-hooks'])
  const customPath = run(checkout, './.githooks/install', [])
  expect(customPath.status).toBe(1)
  expect(customPath.out).toContain('core.hooksPath is already configured')
  expect(ok(checkout, 'git', ['config', '--get', 'core.hooksPath'])).toBe('personal-hooks')
  expect(run(checkout, 'git', ['config', '--local', '--get', 'core.hooksPath']).status).toBe(1)
})
