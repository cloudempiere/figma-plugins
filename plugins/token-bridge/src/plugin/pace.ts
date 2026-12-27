/** Keeps Figma usable during long work, and turns failures into words. */

/** What went wrong, in words. Figma throws texts as well as errors. */
export const reasonOf = (e: unknown): string => (e instanceof Error ? e.message : String(e));

/** Long work runs in slices this long, so Figma stays usable and Cancel gets through. */
const SLICE_MS = 50;

/** Call after each piece of work. It pauses only when the slice is used up, and reports progress then. */
export function pacer(onPause: () => void = () => {}): () => Promise<void> | undefined {
  let start = Date.now();
  return () => {
    if (Date.now() - start < SLICE_MS) return undefined;
    onPause();
    return new Promise<void>(r => setTimeout(r, 0)).then(() => { start = Date.now(); });
  };
}
