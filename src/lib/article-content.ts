import { marked } from 'marked';
import { parseFragment, serialize, type DefaultTreeAdapterTypes as Html } from 'parse5';

function textOf(node: Html.ChildNode): string {
  if ('value' in node) return node.value;
  return 'childNodes' in node ? node.childNodes.map(textOf).join('') : '';
}

const normalize = (title: string) => title.normalize('NFKC').replace(/\s+/g, '');

export function renderArticle(markdown: string, title: string) {
  const fragment = parseFragment(marked.parse(markdown, { async: false }));
  const toc: { id: string; title: string; level: number }[] = [];
  const ids = new Set<string>();
  const first = fragment.childNodes.find(node => 'tagName' in node || textOf(node).trim());
  if (first?.nodeName === 'h1' && normalize(textOf(first)) === normalize(title)) {
    fragment.childNodes.splice(fragment.childNodes.indexOf(first), 1);
  }

  function visit(node: Html.ChildNode) {
    if (!('tagName' in node) || ['pre', 'code', 'script', 'style', 'svg'].includes(node.tagName)) return;
    if (node.tagName === 'img') {
      for (const [name, value] of [['loading', 'lazy'], ['decoding', 'async']]) {
        if (!node.attrs.some(attr => attr.name === name)) node.attrs.push({ name, value });
      }
    }
    if (node.tagName === 'h1') node.tagName = node.nodeName = 'h2';
    if (node.tagName === 'h2' || node.tagName === 'h3') {
      const heading = textOf(node).trim();
      const current = node.attrs.find(attr => attr.name === 'id');
      const base = current?.value || heading.toLowerCase().replace(/[^\w\u4e00-\u9fff]+/g, '-').replace(/^-+|-+$/g, '') || 'section-' + (toc.length + 1);
      let id = base;
      for (let n = 2; ids.has(id); n++) id = base + '-' + n;
      ids.add(id);
      if (current) current.value = id;
      else node.attrs.push({ name: 'id', value: id });
      if (heading) toc.push({ id, title: heading, level: Number(node.tagName[1]) });
    }
    node.childNodes.forEach(visit);
  }
  fragment.childNodes.forEach(visit);
  return { content: serialize(fragment), toc };
}
