/** The frame the plugin keeps its own components in. Made on a page of that name on first use, then reused. */
export async function homeFrame(id: string | undefined, name: string, width: number): Promise<FrameNode> {
  const old = id ? await figma.getNodeByIdAsync(id) : null;
  if (old && !old.removed && old.type === 'FRAME') {
    let p: BaseNode | null = old;
    while (p && p.type !== 'PAGE') p = p.parent;
    await (p as PageNode | null)?.loadAsync();
    return old;
  }
  const frame = figma.createFrame();
  frame.name = name;
  try {
    const page = figma.createPage();
    page.name = name;
    page.appendChild(frame);
  } catch {
    // The free Figma plan limits pages, so use free space on this one.
    const others = figma.currentPage.children.filter(n => n.id !== frame.id);
    frame.x = Math.max(0, ...others.map(n => n.x + n.width)) + 200;
  }
  frame.layoutMode = 'HORIZONTAL';
  frame.layoutWrap = 'WRAP';
  frame.itemSpacing = frame.counterAxisSpacing = 24;
  frame.paddingLeft = frame.paddingRight = frame.paddingTop = frame.paddingBottom = 24;
  frame.resize(width, 100);
  frame.primaryAxisSizingMode = 'FIXED';
  frame.counterAxisSizingMode = 'AUTO';
  return frame;
}
