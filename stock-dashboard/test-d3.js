const d3 = require('d3-hierarchy');
const data = { name: "Root", children: [{ name: "S1", children: [{name: "A", value: 10}] }] };
const root = d3.hierarchy(data).sum(d => d.value);
const tree = d3.treemap().size([100, 100])
  .paddingTop(n => n.depth === 1 ? 30 : 0)
  .paddingInner(n => n.depth === 0 ? 10 : 2);
tree(root);
console.log(root.children[0].children[0].y0);
