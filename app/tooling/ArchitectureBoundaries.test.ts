import { readdirSync, readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const appRoot = resolve(process.cwd(), 'app');

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(entry.name) && !/\.test\.(ts|tsx)$/.test(entry.name) ? [path] : [];
  });
}

function dependencies(path: string): string[] {
  const source = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest);
  const imports: string[] = [];
  function visit(node: ts.Node) {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      imports.push(node.moduleSpecifier.text);
    } else if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments[0] &&
      ts.isStringLiteral(node.arguments[0])
    ) {
      imports.push(node.arguments[0].text);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return imports;
}

function violations(folder: string, allowed: string[]): string[] {
  return sourceFiles(resolve(appRoot, folder)).flatMap((file) =>
    dependencies(file).flatMap((dependency) => {
      const target = dependency.startsWith('.')
        ? relative(appRoot, resolve(dirname(file), dependency)).replaceAll('\\', '/')
        : dependency.startsWith('~/')
          ? dependency.slice(2)
          : dependency;
      const permitted = allowed.some((prefix) => target.startsWith(prefix));
      return permitted ? [] : [`${relative(appRoot, file)} -> ${dependency}`];
    })
  );
}

describe('DDD dependency boundaries', () => {
  it('keeps domain code independent of application, persistence, and presentation', () => {
    expect(violations('domain', ['domain/'])).toEqual([]);
  });

  it('keeps application handlers dependent on ports and domain, not adapters', () => {
    expect(violations('application', ['application/', 'domain/', 'node:'])).toEqual([]);
  });

  it('keeps browser presentation independent of server wiring and persistence', () => {
    const allowed = [
      'presentation/components/',
      'presentation/pages/',
      'application/',
      'domain/',
      'react',
    ];
    expect(violations('presentation/components', allowed)).toEqual([]);
    expect(violations('presentation/pages', allowed)).toEqual([]);
  });
});
