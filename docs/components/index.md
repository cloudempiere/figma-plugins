<script setup>
import rows from '../../data/rows.json';
const list = rows.map(r => [r.a.map(([n]) => n).filter((n, i, all) => all.indexOf(n) === i).join(', '), r.b || '–', r.c, r.nx || '–', r.b ? 'Agreed rule' : 'Suggestion']);
</script>

# MDB to PrimeNG

What replaces each old part. Work has started on two: [Button](./button) and [Icons](./icons).

<DataTable :columns="['MDB in Figma', 'MDB in the old code', 'PrimeNG', 'Shop component', 'Based on']" :rows="list" label="Search a component" />

“Agreed rule” means the shop’s code documentation already says so. A suggestion needs a yes first.

Read from the Figma file and the shop code on 25 December 2026. The shop components were matched by name and purpose, not by comparing them by eye.
