/** Reads CHANGELOG.md into [{ version, date, items }], newest first. Bold marks and code marks are dropped. */
export function parseChangelog(text) {
  const releases = [];
  for (const line of text.split(/\r?\n/)) {
    const head = /^## \[?(\d+\.\d+\.\d+)\]?(?: \((.+)\))?\s*$/.exec(line);
    const now = releases[releases.length - 1];
    const plain = s => s.replace(/\*\*|`/g, '').trim();
    if (head) releases.push({ version: head[1], date: head[2] ?? '', items: [] });
    else if (now && /^- /.test(line)) now.items.push(plain(line.slice(2)));
    else if (now && /^\s+\S/.test(line) && now.items.length) now.items[now.items.length - 1] += ` ${plain(line)}`;
  }
  return releases;
}
