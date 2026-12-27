<script setup>
import icons from '../../data/icons.json';
const n = x => x.toLocaleString('en');
const list = icons.rows.map(r => [r.mdb.join(', '), r.name, n(r.uses), r.inCode ? 'Yes' : 'Not yet']);
const brands = icons.brand.map(b => b.mdb).join(', ');
const none = icons.none.map(([x]) => x).filter(x => x !== 'Wink').join(', ');
const hit = icons.rows.reduce((s, r) => s + r.uses, 0);
</script>

# Icons

The shop uses **Lucide**. {{ n(hit) }} of the {{ n(icons.total) }} MDB icons in the Figma file have a Lucide twin.

1. **Designer:** open Token Bridge on a copy of the file, tab **Icons**, and click “Find MDB icons”.
2. **Designer:** tick the pairs that look right and swap them. The file’s own “Icon” component gets the new drawing, so all its instances follow. No new icon component is made.
3. **Coder:** add an icon to the shop when a screen needs one that is “not yet” there.

## Which icon replaces which

<DataTable :columns="['MDB', 'Lucide', 'Uses in Figma', 'In the shop code']" :rows="list" label="Search an icon" />

## Logos

Lucide has no logos. The shop has its own for: {{ brands }}.

Without a replacement: {{ none }}. Keep only the ones the shop shows.

“Wink” looks like a placeholder. Check it and remove it.
