const VOID_TAGS = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;
// The browser closes these by itself when their parent closes.
const AUTO_CLOSED_TAGS = /^(p|li|dt|dd|option|td|th|tr|tbody|thead|tfoot|colgroup|caption)$/;
const TOKEN =
  /<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>|<(\/?)([a-z][a-z0-9:-]*)(?:"[^"]*"|'[^']*'|[^'">])*>/gi;

/**
 * Admin HTML can be cut off in the middle (for example an unclosed <table>). Put into the page as it is,
 * it swallows everything after it and React fails to hydrate. This closes what is open and drops stray closing tags.
 */
export function closeHtmlTags(html: string): string {
  const open: string[] = [];
  let out = "";
  let last = 0;

  const closeDownTo = (index: number) => {
    let closing = "";
    while (open.length > index) {
      const tag = open.pop() as string;
      if (open.length === index || !AUTO_CLOSED_TAGS.test(tag)) closing += `</${tag}>`;
    }
    return closing;
  };

  for (const match of Array.from(html.matchAll(TOKEN))) {
    out += html.slice(last, match.index);
    last = (match.index ?? 0) + match[0].length;
    const tag = match[3]?.toLowerCase();

    if (!tag || (VOID_TAGS.test(tag) && !match[2])) {
      out += match[0];
    } else if (!match[2]) {
      open.push(tag);
      out += match[0];
    } else {
      const index = open.lastIndexOf(tag);
      if (index !== -1) out += closeDownTo(index);
    }
  }

  // A tag or comment that was cut in the middle has no end, so it is left out.
  out += html.slice(last).replace(/<(?:[a-z/]|!--)[\s\S]*$/i, "");
  return out + closeDownTo(0);
}
