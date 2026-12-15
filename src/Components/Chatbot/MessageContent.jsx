/**
 * Renders a chat message with light Markdown support (paragraphs, lists, headings,
 * **bold** and `code`). It builds React elements directly, so no HTML from the API
 * is ever injected into the page.
 */

const INLINE = /(\*\*[^*]+\*\*|`[^`]+`)/g;

function renderInline(text, keyPrefix) {
  return text.split(INLINE).map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={key} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code key={key} className="px-1.5 py-0.5 rounded bg-ink-950 text-brand-200 text-[0.85em] font-mono">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

const BULLET = /^\s*[-*•]\s+/;
const NUMBERED = /^\s*\d+[.)]\s+/;
const HEADING = /^\s*#{1,6}\s+/;

function toBlocks(text) {
  const blocks = [];
  let list = null;

  const flushList = () => {
    if (list) blocks.push(list);
    list = null;
  };

  for (const line of String(text ?? "").split(/\r?\n/)) {
    if (!line.trim()) {
      flushList();
      continue;
    }
    const ordered = NUMBERED.test(line);
    if (BULLET.test(line) || ordered) {
      const type = ordered ? "ol" : "ul";
      if (!list || list.type !== type) {
        flushList();
        list = { type, items: [] };
      }
      list.items.push(line.replace(ordered ? NUMBERED : BULLET, ""));
      continue;
    }
    flushList();
    if (HEADING.test(line)) {
      blocks.push({ type: "h", text: line.replace(HEADING, "") });
    } else {
      const last = blocks[blocks.length - 1];
      // Consecutive plain lines stay in one paragraph, keeping their line breaks.
      if (last?.type === "p") last.lines.push(line);
      else blocks.push({ type: "p", lines: [line] });
    }
  }
  flushList();
  return blocks;
}

export default function MessageContent({ text }) {
  return (
    <div className="space-y-2.5 leading-relaxed break-words">
      {toBlocks(text).map((block, i) => {
        if (block.type === "h") {
          return (
            <p key={i} className="font-semibold text-white">
              {renderInline(block.text, i)}
            </p>
          );
        }
        if (block.type === "ul" || block.type === "ol") {
          const List = block.type;
          return (
            <List
              key={i}
              className={`pl-5 space-y-1 ${block.type === "ul" ? "list-disc" : "list-decimal"} marker:text-brand-400`}
            >
              {block.items.map((item, j) => (
                <li key={j}>{renderInline(item, `${i}-${j}`)}</li>
              ))}
            </List>
          );
        }
        return (
          <p key={i}>
            {block.lines.map((line, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {renderInline(line, `${i}-${j}`)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
