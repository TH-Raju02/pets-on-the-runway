// Renders the API's plain-text body format safely: blank line = paragraph,
// "## " = heading, "- " = bullet. Never uses innerHTML.
export function parseBody(body) {
  const blocks = [];
  let list = null;
  let para = [];
  const flushPara = () => { if (para.length) { blocks.push({ t: 'p', text: para.join(' ') }); para = []; } };
  const flushList = () => { if (list) { blocks.push({ t: 'ul', items: list }); list = null; } };
  String(body || '').replace(/\r\n?/g, '\n').split('\n').forEach((raw) => {
    const line = raw.trim();
    if (!line) { flushPara(); flushList(); return; }
    if (line.startsWith('## ')) { flushPara(); flushList(); blocks.push({ t: 'h', text: line.slice(3).trim() }); return; }
    if (line.startsWith('- ')) { flushPara(); (list ||= []).push(line.slice(2).trim()); return; }
    flushList();
    para.push(line);
  });
  flushPara(); flushList();
  return blocks;
}

export default function RichText({ body, headingLevel = 3 }) {
  const H = `h${headingLevel}`;
  return parseBody(body).map((b, i) => {
    if (b.t === 'h') return <H key={i}>{b.text}</H>;
    if (b.t === 'ul') return <ul key={i}>{b.items.map((it, j) => <li key={j}>{it}</li>)}</ul>;
    return <p key={i}>{b.text}</p>;
  });
}
