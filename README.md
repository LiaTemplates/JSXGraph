<!--
author:  André Dietrich

version: 0.0.5

email:   LiaScript@web.de

edit:    true

logo:    logo.gif

comment: This template allows you to create JSXGraph graphs in LiaScript.

script:  dist/index.js
script:  https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-svg.js

@JSX.Graph
<jsx-graph>
@0
</jsx-graph>
@end

@JSX.Jessie.Graph
<jsx-graph jessie="true">
@0
</jsx-graph>
@end

@JSX.Graph.withParams
<jsx-graph @0>
@1
</jsx-graph>
@end

@JSX.Script
<script run-once modify="//jsx\n" style="display: block">
const code = `//jsx
@0//jsx
`;

"HTML: <jsx-graph background='false'>" + code + "</jsx-graph>";
</script>
@end

@JSX.Eval: <script>console.html("<jsx-graph>" + `@'input`.replace(/&/g,'&amp;').replace(/</g,'&lt;') + "</jsx-graph>"); ""</script>

@JSX.Jessie.Eval: <script>console.html('<jsx-graph jessie="true">' + `@'input`.replace(/&/g,'&amp;').replace(/</g,'&lt;') + "</jsx-graph>"); ""</script>

@JSX.Load: <script style="display: block; width: 100%" modify="false" run-once>fetch("@0").then(r => r.text()).then(t => send.lia("HTML: <jsx-graph>" + t.replace(/&/g,'&amp;').replace(/</g,'&lt;') + "</jsx-graph>")); "LIA: wait"</script>

-->

# JSXGraph

    --{{0}}--
JSXGraph is a JavaScript library for interactive geometry, function plotting, charting, and data visualization in a web browser. It is widely used in educational contexts to create dynamic mathematical visualizations.

For more information, visit the [JSXGraph website](https://jsxgraph.org).

- __Try it on LiaScript:__

  https://liascript.github.io/course/?https://raw.githubusercontent.com/liaTemplates/JSXGraph/main/README.md

- __See the project on Github:__

  https://github.com/liaTemplates/JSXGraph

- __Experiment in the LiveEditor:__

  https://liascript.github.io/LiveEditor/?/show/file/https://raw.githubusercontent.com/liaTemplates/JSXGraph/main/README.md

    --{{1}}--
Like with other LiaScript templates, there are three ways to integrate JSXGraph, but the easiest way is to copy the import statement into your project. For more information, see the [Sec. Implementation](#implementation).

                           {{1}}
1. Load the latest macros via (this might cause breaking changes)

   `import: https://raw.githubusercontent.com/liaTemplates/JSXGraph/main/README.md`

   or the current version 0.0.5 via:

   `import: https://raw.githubusercontent.com/LiaTemplates/JSXGraph/0.0.5/README.md`

2. __Copy the definitions into your Project__

3. Clone this repository on GitHub


## `@JSX.Graph`

    --{{0}}--
This is the most common way to create JSXGraph graphs in LiaScript. It allows you to create a JSXGraph board with the default parameters. The board is created with the default bounding box and axis settings. You can use the `@JSX.Graph.withParams` macro to customize the board parameters. The board already exists when your code runs, so set default attributes via `board.options` (for example `board.options.text.useMathJax = true`), not via `JXG.Options`: the global `JXG.Options` only affect boards created afterwards, and then all of them.

``` javascript @JSX.Graph
board.options.slider.snapValues = [-5, -2, -1, 0, 1, 2, 5];
board.options.slider.snapValueDistance = 0.2;

var a = board.create('slider', [[2, -5], [7, -5], [-5, 1, 5]], { name: 'a' });
var b = board.create('slider', [[2, -6], [7, -6], [-5, 0, 5]], { name: 'b' });
var c = board.create('slider', [[2, -7], [7, -7], [-5, 0, 5]], { name: 'c' });
 
var f = board.create('functiongraph', [(x) => a.Value() * x * x + b.Value() * x + c.Value()]);
 
var txt = board.create('text', [-9, -5,
       () => JXG.Math.Numerics.generatePolynomialTerm([c.Value(), b.Value(), a.Value()], 2, 'x', 2)
], { fontSize: 18 });
```

    --{{1}}--
Optionally, you can also manually change the parameters of the board, therefor the board has to be named `board` and is not newly created, but overwritten. And the element it is placed, is called `jxgbox` or use `BOARDID`:

      {{2}}
``` javascript @JSX.Graph
board = JXG.JSXGraph.initBoard(BOARDID, {axis:true, boundingbox: [-8, 4, 8, -4]});

var s = board.create('slider',[[1,3],[5,3],[1,10,50]],{name:'n',snapWidth:1});
var a = board.create('slider',[[1,2],[5,2],[-10,-3,0]],{name:'start'});
var b = board.create('slider',[[1,1],[5,1],[0,2*Math.PI,10]],{name:'end'});

var f = function(x){ return Math.sin(x); };

var plot = board.create('functiongraph',[f,function(){return a.Value();}, function(){return b.Value();}]);

var os = board.create('riemannsum',[f,
    function(){ return s.Value();}, function(){ return "left";},
    function(){return a.Value();},
    function(){return b.Value();}
    ],
    {fillColor:'#ffff00', fillOpacity:0.3});

board.create('text',[-6,-3,function(){ return 'Sum='+(JXG.Math.Numerics.riemann(f,s.Value(),'left',a.Value(),b.Value())[2]).toFixed(4); }]);
```

## `@JSX.Graph.withParams`

    --{{0}}--
This macro allows you to create a JSXGraph board with custom parameters. You can specify the bounding box, axis visibility, and other parameters directly in the macro.


```js @JSX.Graph.withParams(`boundingbox="[-5, 5, 5, -5]" showNavigation="false"`)
var A = [],
    s = [],
    B = [],
    c = [],
    r = [],
    k;
 
var attA = {
    name: '',
    strokeColor: '#7355ff',
    fillColor: '#7355ff'
};
A[0] = board.create('point', [2.5, -3], attA);
A[1] = board.create('point', [2, 4], attA);
A[2] = board.create('point', [-2.5, 3], attA);
A[3] = board.create('point', [-4, -2], attA);
A[4] = board.create('point', [0, -4], attA);
 
for (k = 0; k < 5; k++) {
    s[k] = board.create('segment', [A[k], A[(k + 2) % 5]], {
        strokeColor: 'blue',
        strokeWidth: 1
    });
}
 
var attB = {
    name: '',
    strokeColor: '#EA0000',
    fillColor: '#EA0000'
};
for (k = 0; k < 5; k++) {
    B[k] = board.create('intersection', [s[k], s[(k - 1 + 5) % 5], 0], attB);
}
 
var attC = {
    strokeColor: '#aaaaaa',
    strokeWidth: 1
};
for (k = 0; k < 5; k++) {
    c[k] = board.create('circle', [A[k], B[k], A[(k + 1) % 5]], attC);
}
 
var attR = {
    strokeColor: '#ff0000',
    strokeWidth: 2
};
for (k = 0; k < 5; k++) {
    r[k] = board.create('radicalaxis', [c[k], c[(k - 1 + 5) % 5]], attR);
}
```

---


``` javascript @JSX.Graph.withParams(`boundingbox="[-5, 5, 5, -5]" axis="false" showNavigation="false"`)
board.options.label.autoPosition = true;
board.options.text.useMathJax = true;
board.options.text.fontSize = 16;

var p1 = board.create('point', [-3, -3], {
    name: '\\(p_1\\)'
});
var p2 = board.create('point', [0, 3], {
    name: '\\(p_2\\)'
});
var p3 = board.create('point', [3, -4], {
    name: '\\(p_3\\)'
});
 
var l1 = board.create('arrow', [p1, p2], {
    withLabel: true,
    name: '\\(\\vec{v}\\)',
    label: {
        position: 'bot',
        offset: [-25, 0]
    },
    lastArrow: {
        type: 4,
        size: 8
    }
});
var l2 = board.create('arrow', [p1, p3], {
    withLabel: true,
    name: '\\(\\vec{w}\\)',
    label: {
        position: 'top',
        offset: [25, -25]
    },
    lastArrow: {
        type: 4,
        size: 8
    }
});
var l3 = board.create('arrow', [p2, p3], {});
 
var m1 = board.create('midpoint', [p2, p3], {
    name: '\\(m_1\\)'
});
var m2 = board.create('midpoint', [p1, p3], {
    name: '\\(m_2\\)'
});
var m3 = board.create('midpoint', [p1, p2], {
    name: '\\(m_3\\)'
});
 
var s1 = board.create('segment', [p1, m1], {});
var s2 = board.create('segment', [p2, m2], {});
var s3 = board.create('segment', [p3, m3], {});
 
var s = board.create('intersection', [s1, s2], {
    name: '\\(s\\)'
});
```

## `@JSX.Script`

    --{{0}}--
This macro allows your users to read and modify the code that is used to create the JSXGraph board. It is useful for educational purposes, where you want to show the underlying code and allow users to experiment with it. The difference is indicated by the different background color of the code block. Simply double-click onto the board, to reveal the code and modify it.

``` javascript @JSX.Script
board = JXG.JSXGraph.initBoard(jxgbox, {boundingbox: [-1, 9, 13, -3]});

var s = board.create(
  'slider',
  [
    [4, 7],
    [8, 7],
    [1, 1, 1.5],
  ],
  { name: 'S', strokeColor: 'black', fillColor: 'white' }
)
var f = [
  function () { return (s.Value() * 4.5).toFixed(2) },
  function () { return (s.Value() * -1).toFixed(2) },
  function () { return (s.Value() * 3).toFixed(2) },
  function () { return (s.Value() * 2).toFixed(2) },
  function () { return (s.Value() * -0.5).toFixed(2) },
  function () { return (s.Value() * 5.5).toFixed(2) },
  function () { return (s.Value() * 2.5).toFixed(2) },
  function () { return (s.Value() * -0.75).toFixed(2) },
  function () { return (s.Value() * 3.5).toFixed(2) },
  function () { return (s.Value() * 2).toFixed(2) },
  function () { return (s.Value() * -1.25).toFixed(2) },
]
var chart = board.create('chart', [f], {
  chartStyle: 'bar',
  width: 0.8,
  labels: f,
  colorArray: [
    '#8E1B77',
    '#BE1679',
    '#DC1765',
    '#DA2130',
    '#DB311B',
    '#DF4917',
    '#E36317',
    '#E87F1A',
    '#F1B112',
    '#FCF302',
    '#C1E212',
  ],
})

var dataArr = [4, 1, 3, 2, 5, 6.5, 1.5, 2, 0.5, 1.5, -1]
var chart2 = board.create('chart', dataArr, { chartStyle: 'line,point' })
chart2[0].setAttribute('strokeColor:black', 'strokeWidth:2')
for (var i = 0; i < 11; i++) {
  chart2[1][i].setAttribute({
    strokeColor: 'black',
    fillColor: 'white',
    face: '[]',
    size: 4,
    strokeWidth: 2,
  })
}
board.unsuspendUpdate()
```

## `@JSX.Eval`

    --{{0}}--
This macro turns a code block into an executable JSXGraph code block. It is useful for quickly testing and experimenting with JSXGraph code snippets. Simply write your JSXGraph code in a code block and prefix and append `@JSX.Eval`.

``` javascript 
board = JXG.JSXGraph.initBoard(jxgbox, {
  boundingbox: [-5, 5, 5, -5],
  axis: false,
  showNavigation: false,
  zoom: {
    enabled: false
  },
  pan: {
    enabled: false
  }
});
 
var view = board.create(
  'view3d',
  [[-2.5, -4], [5, 8], [[-2, 2], [-2, 2], [-2, 2]]],
  {
    projection: 'central',
    trackball: {enabled: true},
    depthOrder: {enabled: true},
    xAxis: {visible: false},
    yAxis: {visible: false},
    zAxis: {visible: false},
    xPlaneRear: {visible: false},
    yPlaneRear: {visible: false},
    zPlaneRear: {fillOpacity: 0.2, visible: false}
});

let rho = 1.6180339887;
let vertexList = [
  [0, -1, -rho], [0, +1, -rho], [0, -1, rho], [0, +1, rho],
  [1, rho, 0], [-1, rho, 0], [1, -rho, 0], [-1, -rho, 0],
  [-rho, 0, 1], [-rho, 0, -1], [rho, 0, 1], [rho, 0, -1]
];
let faceArray = [
  [4, 1, 11],
  [11, 1, 0],
  [6, 11, 0],
  [0, 1, 9],
  [11, 10, 4],
  [9, 1, 5],
  [8, 9, 5],
  [5, 3, 8],
  [6, 10, 11],
  [2, 3, 10],
  [2, 10, 6],
  [8, 3, 2],
  [3, 4, 10],
  [7, 8, 2],
  [9, 8, 7],
  [0, 9, 7],
  [4, 3, 5],
  [5, 1, 4],
  [0, 7, 6],
  [7, 2, 6]
];
 
let iterations = 3;   // 0 is a 20 sided icosahedron,  1 is 80 sided, 2 is 320 sided, 3 is 1280 sided, etc
 
/* midpoint between two vertices */
let midPoint = (p1, p2) => [(p2[0] + p1[0]) / 2, (p2[1] + p1[1]) / 2, (p2[2] + p1[2]) / 2];
 
/* calculate the unit vector */
let v3Unit = (v) => {
  let length = Math.sqrt(Math.pow(v[0], 2) + Math.pow(v[1], 2) + Math.pow(v[2], 2));
  return [v[0] / length, v[1] / length, v[2] / length];
};
 
let newFaceArray = [];
 
for (let j = 0; j < iterations; j++) {
  newFaceArray = [];
  for (let i = 0; i < faceArray.length; i++) {
    let f = faceArray[i];
 
    // add three new points at the midpoint of each vertex
    let m0 = midPoint(vertexList[f[1]], vertexList[f[2]]);
    let m1 = midPoint(vertexList[f[0]], vertexList[f[2]]);
    let m2 = midPoint(vertexList[f[0]], vertexList[f[1]]);

    let radius = 2;  // our icos ran from +1 to -1

    let p0 = vertexList.push(v3Unit(m0).map((n) => n * radius)) - 1;  //new vertex point on surface of sphere through centroid and origin
    let p1 = vertexList.push(v3Unit(m1).map((n) => n * radius)) - 1;
    let p2 = vertexList.push(v3Unit(m2).map((n) => n * radius)) - 1;

    // now four faces - the three corner-to-midpoints and then all three midpoints
    newFaceArray.push([f[0], p2, p1]);
    newFaceArray.push([f[1], p0, p2]);
    newFaceArray.push([f[2], p1, p0]);
    newFaceArray.push([p0, p1, p2]);
  }
  faceArray = newFaceArray;   // in case we go around again
}
 
var ico = view.create('polyhedron3d', [vertexList, faceArray], {
  fillColorArray: [],
  fillOpacity: 1,
  strokeWidth: 0.1,
  layer: 12,
  shader: {
    enabled: true,
    type: 'angle',
    hue: 0,
    saturation: 90,
    minlightness: 60,
    maxLightness: 80
  }
});
```
@JSX.Eval

## `@JSX.Load`

    --{{0}}--
This macro allows you to load JSXGraph code from an external file. It is useful for organizing your code and reusing it across multiple projects. Simply provide the URL of the file containing the JSXGraph code.

`@[JSX.Load](test.js)`

@[JSX.Load](test.js)

## `@JSX.Jessie.Graph`

    --{{0}}--
[JessieCode](https://jsxgraph.org/docs/symbols/JessieCode.html) is the short scripting language of JSXGraph. Instead of `board.create('point', [0, 0], {name: 'O'})` you write `O = point(0, 0) <<name: 'O'>>;`. The board is available as `$board`. This macro works like `@JSX.Graph`, but evaluates the code block as JessieCode.

```js @JSX.Jessie.Graph
$board.setView([-7,4,7,-4],keepaspectratio=true);
O=point(0,0)<<name:'0',fixed:true>>;
U=point(1,0)<<name:'1',fixed:true>>;
I=point(0,1)<<name:'i',fixed:true>>;
x=line(O,U)<<withLabel:true,name:'x',lastArrow:true>>;
y=line(O,I)<<withLabel:true,name:'y',lastArrow:true>>;
r = 3;
c=circle(O,r);
p=point(1,1)<<color:'lime'>>;
g=<<x:1,y:1>>;
p.on('drag',function(){
	if(sqrt(p.X()^2+p.Y()^2)>r) {
		p.moveTo([g.x,g.y]);
	};
	g.x=p.X();
	g.y=p.Y();
});
```

## `@JSX.Jessie.Eval`

    --{{0}}--
Like `@JSX.Eval`, this macro turns a code block into an editable and executable one, but for JessieCode. Change the code and press the run button. Output of `$log(...)` goes to the browser console.

``` text
A = point(-3, -2) <<name: 'A'>>;
B = point(3, -2) <<name: 'B'>>;
C = point(0, 3) <<name: 'C', color: 'lime'>>;
t = polygon(A, B, C) <<fillOpacity: 0.2>>;
c = circumcircle(A, B, C) <<strokeColor: 'red'>>;
$log(A.X() < B.X());
```
@JSX.Jessie.Eval

## Hand-drawn styles

    --{{0}}--
With the attribute `sketch`, a board looks as if it were drawn by hand. There are four styles: `pencil`, `chalk`, `watercolor` and `felt`. Pass it with `@JSX.Graph.withParams`. Texts are then drawn into the SVG, so that they get the same look; formulas typeset with MathJax stay as they are.

`pencil`

```js @JSX.Graph.withParams(`sketch="pencil" keepaspectratio="true"`)
board.options.text.fontSize = 18
var A = board.create('point', [-6, -2], {name: 'A', strokeColor: '#333', fillColor: '#333'})
var B = board.create('point', [6, -2], {name: 'B', strokeColor: '#333', fillColor: '#333'})
var M = board.create('midpoint', [A, B], {name: 'M', size: 2})
var k = board.create('circle', [M, A], {strokeColor: '#333', strokeWidth: 3})
var C = board.create('glider', [2, 4, k], {name: 'C', strokeColor: '#c33', fillColor: '#c33'})
board.create('polygon', [A, B, C], {fillColor: '#999', fillOpacity: 0.15, borders: {strokeColor: '#222', strokeWidth: 3.5}})
board.create('angle', [A, C, B], {radius: 1.5, name: '90°', fillColor: '#555', strokeColor: '#333'})
board.create('text', [-9, 8, 'Thales: move C'], {fontSize: 22})
```

`chalk`

```js @JSX.Graph.withParams(`sketch="chalk"`)
board.options.text.fontSize = 18
var a = board.create('slider', [[2, -8], [7, -8], [-3, 1, 3]], {name: 'a'})
board.create('functiongraph', [x => a.Value() * Math.sin(x)], {strokeColor: '#ffeb7a', strokeWidth: 4})
board.create('functiongraph', [x => 0.1 * x * x - 3], {strokeColor: '#9fe0ff', strokeWidth: 4})
board.create('text', [-9, 8, 'f(x) = a · sin(x)'], {fontSize: 24, strokeColor: '#ffeb7a'})
```

`watercolor`

```js @JSX.Graph.withParams(`sketch="watercolor" keepaspectratio="true"`)
var P = [[-7, -6], [-2, 6], [3, -1], [8, 5], [8, -7]].map(c => board.create('point', c, {withLabel: false, size: 4, color: '#345'}))
board.create('polygon', [P[0], P[1], P[2]], {fillColor: '#2a7fd4', fillOpacity: 0.55, borders: {strokeColor: '#1d5a99', strokeWidth: 2}})
board.create('polygon', [P[2], P[3], P[4]], {fillColor: '#e0663a', fillOpacity: 0.55, borders: {strokeColor: '#a3431f', strokeWidth: 2}})
board.create('polygon', [P[0], P[2], P[4]], {fillColor: '#4caf50', fillOpacity: 0.45, borders: {strokeColor: '#2e7d32', strokeWidth: 2}})
board.create('circle', [[-5, 5], 2], {fillColor: '#f2c230', fillOpacity: 0.6, strokeColor: '#c49000'})
```

`felt`

```js @JSX.Graph.withParams(`sketch="felt"`)
board.options.text.fontSize = 18
var n = board.create('slider', [[1, 8], [6, 8], [2, 6, 30]], {name: 'n', snapWidth: 1})
var f = x => 4 * Math.sin(x / 2) + 2
board.create('functiongraph', [f, -8, 8], {strokeColor: '#1b3a8a', strokeWidth: 3})
board.create('riemannsum', [f, () => n.Value(), 'middle', -8, 8], {fillColor: '#ff8a65', fillOpacity: 0.35, strokeColor: '#bf360c', strokeWidth: 1.5})
```

## Implementation

The LiaScript implementation of JSXGraph is based on a custom webcomponent `<jsx-graph>`. See the implementation in [src/index.ts](src/index.ts) for more details.

``` html
script:  dist/index.js
script:  https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-svg.js

@JSX.Graph
<jsx-graph>
@0
</jsx-graph>
@end

@JSX.Graph.withParams
<jsx-graph @0>
@1
</jsx-graph>
@end

@JSX.Script
<script run-once modify="//jsx\n" style="display: block">
const code = `//jsx
@0//jsx
`;

"HTML: <jsx-graph background='false'>" + code + "</jsx-graph>";
</script>
@end

@JSX.Jessie.Graph
<jsx-graph jessie="true">
@0
</jsx-graph>
@end

@JSX.Eval: <script>console.html("<jsx-graph>" + `@'input`.replace(/&/g,'&amp;').replace(/</g,'&lt;') + "</jsx-graph>"); ""</script>

@JSX.Jessie.Eval: <script>console.html('<jsx-graph jessie="true">' + `@'input`.replace(/&/g,'&amp;').replace(/</g,'&lt;') + "</jsx-graph>"); ""</script>

@JSX.Load: <script style="display: block; width: 100%" modify="false" run-once>fetch("@0").then(r => r.text()).then(t => send.lia("HTML: <jsx-graph>" + t.replace(/&/g,'&amp;').replace(/</g,'&lt;') + "</jsx-graph>")); "LIA: wait"</script>
```
