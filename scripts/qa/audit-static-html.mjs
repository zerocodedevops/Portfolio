import fs from 'node:fs';
import path from 'node:path';
import { parse as parseJavaScript } from 'acorn';
import { parse as parseHtml } from 'parse5';

function inspectHtml(file) {
  const absolutePath = path.resolve(file);
  const html = fs.readFileSync(absolutePath, 'utf8');
  const parseErrors = [];
  const document = parseHtml(html, { onParseError: (error) => parseErrors.push(error) });
  const ids = new Set();
  const references = [];
  const localScripts = [];
  const imagesWithoutAlt = [];
  const duplicateIds = [];
  const inlineScripts = [];

  function walk(node) {
    const attrs = Object.fromEntries((node.attrs ?? []).map(({ name, value }) => [name, value]));
    if (attrs.id) {
      if (ids.has(attrs.id)) duplicateIds.push(attrs.id);
      ids.add(attrs.id);
    }
    if (node.tagName === 'img' && !Object.hasOwn(attrs, 'alt')) imagesWithoutAlt.push(attrs.src ?? '(src ausente)');
    if (node.tagName === 'a' && attrs.href?.startsWith('#') && attrs.href.length > 1) {
      references.push(decodeURIComponent(attrs.href.slice(1)));
    }
    if (node.tagName === 'script') {
      if (attrs.src) {
        if (!/^(?:[a-z]+:)?\/\//i.test(attrs.src) && !attrs.src.startsWith('data:')) {
          localScripts.push(path.resolve(path.dirname(absolutePath), attrs.src.split(/[?#]/, 1)[0]));
        }
      } else {
        inlineScripts.push((node.childNodes ?? []).map((child) => child.value ?? '').join(''));
      }
    }
    for (const child of node.childNodes ?? []) walk(child);
  }

  walk(document);
  const title = (html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i) ?? [])[1];
  const lang = (html.match(/<html\b[^>]*\blang=["']([^"']+)/i) ?? [])[1];
  const hasViewport = /<meta\b[^>]*\bname=["']viewport["']/i.test(html);
  const failures = [];

  if (!/^\s*<!doctype html/i.test(html)) failures.push('missing HTML doctype');
  if (!lang) failures.push('missing html lang');
  if (!title?.trim()) failures.push('missing title');
  if (!hasViewport) failures.push('missing viewport meta');
  if (parseErrors.length) failures.push(`${parseErrors.length} HTML parse error(s)`);
  if (duplicateIds.length) failures.push(`duplicate IDs: ${[...new Set(duplicateIds)].join(', ')}`);
  if (imagesWithoutAlt.length) failures.push(`images without alt: ${imagesWithoutAlt.join(', ')}`);
  for (const id of references) if (!ids.has(id)) failures.push(`broken local fragment: #${id}`);
  for (const script of localScripts) if (!fs.existsSync(script)) failures.push(`missing local script: ${path.relative(process.cwd(), script)}`);
  for (const [index, script] of inlineScripts.entries()) {
    try {
      parseJavaScript(script, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true });
    } catch (error) {
      failures.push(`inline script ${index + 1}: ${error.message}`);
    }
  }

  return {
    file: path.relative(process.cwd(), absolutePath),
    title: title?.replace(/<[^>]+>/g, '').trim() ?? null,
    ids: ids.size,
    localFragmentCount: references.length,
    localScriptCount: localScripts.length,
    inlineScriptCount: inlineScripts.length,
    failures,
  };
}

const files = process.argv.slice(2);
if (!files.length) {
  console.error('Usage: node scripts/qa/audit-static-html.mjs <page.html> [page.html ...]');
  process.exit(2);
}

let failed = false;
for (const file of files) {
  try {
    const result = inspectHtml(file);
    console.log(`${result.failures.length ? 'FAIL' : 'PASS'} ${result.file}: ${result.ids} IDs, ${result.localFragmentCount} local fragments, ${result.localScriptCount} local scripts, ${result.inlineScriptCount} inline scripts`);
    for (const failure of result.failures) console.error(`  - ${failure}`);
    failed ||= result.failures.length > 0;
  } catch (error) {
    failed = true;
    console.error(`FAIL ${file}: ${error.message}`);
  }
}

process.exitCode = failed ? 1 : 0;
