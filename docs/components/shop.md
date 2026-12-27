<script setup>
import rows from '../../data/cross.json';
const WHERE = { both: 'Both', figma: 'Only Figma', nx: 'Only code' };
const list = rows.map(r => [r.t, r.a, WHERE[r.s], r.f.join(', ') || '–', r.n.join(', ') || '–']);
const count = s => rows.filter(r => r.s === s).length;
</script>

# The shop’s own parts

Parts we made ourselves, such as the product card or the cart line. {{ count('both') }} topics exist in Figma and in code, {{ count('figma') }} only in Figma and {{ count('nx') }} only in code.

These pairs were matched by name and purpose. Before you use one, designer and coder look at both together.

<DataTable :columns="['Part', 'Area', 'Where', 'In Figma', 'In code']" :rows="list" label="Search a part" />

“Only” means that no match was found, even if a screen shows it. Read on 25 December 2026.
