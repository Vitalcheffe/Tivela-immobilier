import { Fragment, type ReactNode } from 'react';

/* ------------------------------------------------------------------ */
/* Markdown minimal pour les bulles de l'assistant.                    */
/* Entrée = sortie de LLM, donc non fiable : on ne génère QUE des      */
/* éléments React (jamais de HTML brut), et seuls http(s) sont cliquables. */
/* Syntaxe acceptée : **gras**, *italique*, [libellé](https://…),      */
/* titres « # » à « ### », listes « - » et « 1. », paragraphes.         */
/* Tout le reste est du texte.                                         */
/* ------------------------------------------------------------------ */

const SAFE_LINK = /^https?:\/\/[^\s]+$/i;
/** Emojis et pictogrammes : bannis de l'interface, même si le modèle en émet. */
const PICTOGRAPH = /\p{Extended_Pictographic}|\uFE0F|\u20E3|\u200D/gu;

function withoutPictographs(text: string): string {
  return text.replace(PICTOGRAPH, '').replace(/[ \t]{2,}/g, ' ').trim();
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  // Gras, italique, lien — dans cet ordre de priorité.
  const pattern = /\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let cursor = 0;
  let match: RegExpExecArray | null;
  let index = 0;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > cursor) nodes.push(text.slice(cursor, match.index));
    const key = `${keyPrefix}-i${index++}`;
    if (match[1]) {
      nodes.push(
        <strong key={key} className="font-semibold">
          {match[1]}
        </strong>
      );
    } else if (match[2]) {
      nodes.push(<em key={key}>{match[2]}</em>);
    } else if (match[3] && SAFE_LINK.test(match[4])) {
      nodes.push(
        <a key={key} href={match[4]} target="_blank" rel="noreferrer" className="underline underline-offset-2">
          {match[3]}
        </a>
      );
    } else if (match[3]) {
      nodes.push(`${match[3]} (${match[4]})`);
    }
    cursor = match.index + match[0].length;
  }
  if (cursor < text.length) nodes.push(text.slice(cursor));
  return nodes;
}

export function MarkdownText({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  const lines = withoutPictographs(text).split('\n');
  let listItems: { ordered: boolean; text: string }[] = [];
  let paragraphs: string[] = [];

  const flushParagraph = (key: string) => {
    if (paragraphs.length === 0) return;
    blocks.push(
      <p key={key} className="whitespace-pre-wrap">
        {renderInline(paragraphs.join('\n'), key)}
      </p>
    );
    paragraphs = [];
  };

  const flushList = (key: string) => {
    if (listItems.length === 0) return;
    const ordered = listItems[0].ordered;
    const items = listItems.map((item, i) => (
      <li key={`${key}-li${i}`} className="ms-4">
        {renderInline(item.text, `${key}-li${i}`)}
      </li>
    ));
    blocks.push(
      ordered ? (
        <ol key={key} className="list-decimal space-y-1">
          {items}
        </ol>
      ) : (
        <ul key={key} className="list-disc space-y-1">
          {items}
        </ul>
      )
    );
    listItems = [];
  };

  lines.forEach((raw, lineIndex) => {
    const line = raw.trimEnd();
    const heading = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*$/);
    if (heading) {
      flushParagraph(`p${lineIndex}`);
      flushList(`l${lineIndex}`);
      const level = heading[1].length;
      blocks.push(
        <p key={`h${lineIndex}`} role="heading" aria-level={Math.min(level + 1, 6)} className={level <= 2 ? 'pt-1 font-display text-base font-semibold' : 'pt-1 text-sm font-semibold'}>
          {renderInline(heading[2], `h${lineIndex}`)}
        </p>
      );
      return;
    }
    const bullet = line.match(/^\s*[-•]\s+(.*)$/);
    const numbered = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (bullet) {
      flushParagraph(`p${lineIndex}`);
      if (listItems[0]?.ordered) flushList(`l${lineIndex}`);
      listItems.push({ ordered: false, text: bullet[1] });
    } else if (numbered) {
      flushParagraph(`p${lineIndex}`);
      if (listItems[0] && !listItems[0].ordered) flushList(`l${lineIndex}`);
      listItems.push({ ordered: true, text: numbered[1] });
    } else if (line === '') {
      flushParagraph(`p${lineIndex}`);
      flushList(`l${lineIndex}`);
    } else {
      flushList(`l${lineIndex}`);
      paragraphs.push(line);
    }
  });
  flushParagraph('p-end');
  flushList('l-end');

  return <div className="space-y-2">{blocks.map((block, i) => <Fragment key={i}>{block}</Fragment>)}</div>;
}
