import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('release image workflow', () => {
  it('publishes tags and releases to GHCR with the built-in token', () => {
    const workflow = readFileSync('.github/workflows/release-image.yml', 'utf8').replace(
      /\r\n/g,
      '\n'
    );
    expect(workflow).toContain('release:\n    types: [published]');
    expect(workflow).toContain("tags: ['**']");
    expect(workflow).toContain('contents: read');
    expect(workflow).toContain('packages: write');
    expect(workflow).toContain('registry: ghcr.io');
    expect(workflow).toContain('password: ${{ secrets.GITHUB_TOKEN }}');
    expect(workflow).toContain('push: true');
    expect(workflow).toContain('latest=false');
    expect(workflow).toContain(
      "github.event_name == 'release' && !github.event.release.prerelease"
    );
    expect(workflow).toContain('github.event.release.tag_name || github.ref_name');
    expect(workflow).toContain('cancel-in-progress: false');
  });

  it('excludes local secrets and checkout metadata from the build context', () => {
    const ignored = readFileSync('.dockerignore', 'utf8').split(/\r?\n/);
    expect(ignored).toEqual(expect.arrayContaining(['.git', '.env', '.env.*']));
  });

  it('requires the shared test workflow to pass before publishing', () => {
    const workflow = readFileSync('.github/workflows/release-image.yml', 'utf8').replace(
      /\r\n/g,
      '\n'
    );
    expect(workflow).toContain('uses: ./.github/workflows/ci.yml');
    expect(workflow).toContain('needs: tests');
    expect(workflow).not.toContain('continue-on-error: true');
    expect(workflow).not.toContain('if: always()');
  });

  it('runs shared CI for branches and pull requests against migrated PostgreSQL', () => {
    const workflow = readFileSync('.github/workflows/ci.yml', 'utf8').replace(/\r\n/g, '\n');
    expect(workflow).toContain("branches: ['**']");
    expect(workflow).toContain('pull_request:');
    expect(workflow).toContain('workflow_call:');
    expect(workflow).toContain('image: postgres:18-alpine');
    expect(workflow).toContain('uses: oven-sh/setup-bun@v2');
    expect(workflow).toContain('bun-version: 1.3.13');
    expect(workflow).toContain('bun install --frozen-lockfile');
    expect(workflow).toContain('bunx prisma generate');
    expect(workflow).toContain('bunx prisma migrate deploy');
    expect(workflow).toContain('run: bun run test\n');
    expect(workflow).toContain('run: bun run test:integration');
    expect(workflow).toContain('run: bun run typecheck');
    expect(workflow).toContain('run: bun run lint:check');
    expect(workflow).toContain('run: bun run build');
    expect(workflow).not.toContain('packages: write');
  });
});
