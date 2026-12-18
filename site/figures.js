"use strict";

// Profile-weighted means over active sessions, starting at turn 2.
// Triples contain the smoothed estimate and its 95% bootstrap limits.
// Each series stops at the corresponding median session length.
const disclosure = {
  harness: [
    [0.6114763, 0.568276, 0.6555452],
    [0.5634077, 0.5232847, 0.6050949],
    [0.5171344, 0.4805516, 0.5550158],
    [0.474816, 0.4403653, 0.5104125],
    [0.4386796, 0.406219, 0.4707716],
    [0.4105574, 0.3802386, 0.4395138],
    [0.3913746, 0.3624566, 0.4184871],
    [0.3808052, 0.3524632, 0.4066702],
    [0.3772946, 0.3488845, 0.4028585],
    [0.3784811, 0.3504029, 0.4041173],
    [0.3818256, 0.3524702, 0.4082373],
    [0.3851735, 0.3541802, 0.4126902],
    [0.3870681, 0.3552368, 0.4164594],
    [0.3868077, 0.3552932, 0.4173919],
    [0.3843557, 0.3522452, 0.4157483],
    [0.3801998, 0.3486974, 0.410333],
    [0.3751839, 0.3456761, 0.4045166],
    [0.3702918, 0.340996, 0.3982725],
    [0.3663813, 0.3377926, 0.3935502],
    [0.3639308, 0.3351356, 0.3917405],
    [0.3628953, 0.3337447, 0.3919521],
    [0.3627392, 0.3329569, 0.3936202],
    [0.3626357, 0.3311566, 0.3950585],
    [0.3617518, 0.3302651, 0.3940342],
    [0.3595175, 0.3287872, 0.3912144],
    [0.3557976, 0.326632, 0.3860244],
    [0.3509301, 0.3225143, 0.3783458],
    [0.345628, 0.3187866, 0.3712337],
    [0.3407703, 0.3156105, 0.3647332],
    [0.3371323, 0.3108408, 0.3611359],
    [0.3351335, 0.3076173, 0.360103],
    [0.3346949, 0.3064084, 0.3612595],
    [0.335267, 0.3046224, 0.3632579],
    [0.3360279, 0.3046911, 0.364838],
    [0.3361704, 0.3033847, 0.365882],
    [0.3351598, 0.3029305, 0.3651966],
    [0.3328589, 0.3002648, 0.3618829],
    [0.3294929, 0.2976668, 0.3588697],
    [0.325498, 0.2950263, 0.3549781],
    [0.3213415, 0.2917697, 0.3504537],
    [0.3173925, 0.2886151, 0.3462375],
    [0.3138715, 0.2870928, 0.3429016],
    [0.3108666, 0.2848614, 0.3397946],
    [0.3083746, 0.2816135, 0.3369473],
    [0.3063334, 0.2796301, 0.3341741],
    [0.3046335, 0.2773448, 0.331518],
    [0.3031163, 0.2761183, 0.3290329],
    [0.3015774, 0.2741881, 0.3276736],
    [0.2997838, 0.2717251, 0.3268084],
    [0.2975029, 0.2695762, 0.3261753],
    [0.2945327, 0.2662724, 0.3252109],
    [0.2907287, 0.2610404, 0.3234142],
    [0.2860307, 0.2553556, 0.3192518],
    [0.2804985, 0.2491888, 0.3139302],
    [0.2743509, 0.2433391, 0.3074554],
    [0.267987, 0.2376468, 0.3002037],
    [0.2619587, 0.232739, 0.2928047],
    [0.2568793, 0.2287503, 0.2858573],
    [0.2532831, 0.2271898, 0.2809393],
    [0.2514859, 0.2260976, 0.2776611],
    [0.2514987, 0.2276445, 0.2767167],
    [0.253026, 0.2296371, 0.2789635],
    [0.2555388, 0.2316625, 0.2819516],
    [0.2583829, 0.2336304, 0.2850041],
    [0.2608829, 0.2352068, 0.2876764],
    [0.2624232, 0.2356084, 0.2905468],
    [0.2625141, 0.2345138, 0.2904574],
    [0.2608605, 0.2321417, 0.2890504],
    [0.2574332, 0.2293091, 0.2856666],
    [0.2525178, 0.2246496, 0.2801954],
    [0.2466972, 0.218888, 0.2738504],
    [0.2407392, 0.2125829, 0.268444],
    [0.2353978, 0.2071122, 0.2635671],
    [0.2311943, 0.2024939, 0.2594864],
    [0.228269, 0.1992617, 0.2575874],
    [0.2263782, 0.197302, 0.2561031],
    [0.2250467, 0.1968226, 0.2546743],
    [0.2238122, 0.1959233, 0.2521138],
    [0.2224511, 0.1960517, 0.2492733],
    [0.2210839, 0.1958327, 0.2476237],
    [0.2201185, 0.1964166, 0.2457196],
    [0.2200584, 0.1959668, 0.2451526],
    [0.2212629, 0.1970665, 0.2464468],
    [0.2237609, 0.1987195, 0.2496658],
    [0.2272031, 0.2011872, 0.2547617],
    [0.2309776, 0.2037813, 0.2593115],
    [0.2344506, 0.2052467, 0.2638382],
    [0.2372252, 0.2056954, 0.2682303],
    [0.2392925, 0.2067139, 0.2717545],
    [0.2409878, 0.2078005, 0.2753875],
    [0.2427666, 0.2078298, 0.2789043],
    [0.2449159, 0.209509, 0.2815323],
    [0.2473581, 0.2124423, 0.2840016],
    [0.2496508, 0.2140934, 0.2856889],
    [0.2511664, 0.2162132, 0.2874746],
    [0.2513381, 0.2183692, 0.2871062],
    [0.2498403, 0.2182273, 0.284352],
    [0.24664, 0.2150157, 0.2799312],
    [0.2419495, 0.2110901, 0.2738272],
    [0.2361564, 0.2060284, 0.2661677],
    [0.2297861, 0.1986913, 0.2599447],
    [0.2234879, 0.192172, 0.2533777],
    [0.2179884, 0.187182, 0.2481768],
    [0.2139663, 0.1851995, 0.24447],
    [0.2118587, 0.1830644, 0.2419504],
    [0.2116836, 0.1843344, 0.2413492],
    [0.2129822, 0.1857259, 0.24196],
    [0.2149466, 0.1877923, 0.2432164],
    [0.2166963, 0.188953, 0.2451009],
    [0.2175862, 0.189181, 0.2461998],
    [0.2173995, 0.1880816, 0.2477781],
    [0.2163413, 0.1861723, 0.2480197],
    [0.2148588, 0.1835983, 0.2482314],
    [0.2134013, 0.180828, 0.2490215],
    [0.2122467, 0.1786273, 0.2495917],
    [0.2114553, 0.1762737, 0.2498939],
    [0.2109283, 0.1732037, 0.2504124],
    [0.210504, 0.1712815, 0.2504324],
    [0.2100354, 0.1698265, 0.2506841]
  ],
  fullProfile: [
    [0.8207985, 0.7157442, 0.9299314],
    [0.7318891, 0.6403907, 0.8311737],
    [0.6443825, 0.5615504, 0.7330609],
    [0.5609111, 0.4882876, 0.6380764],
    [0.4843233, 0.4213447, 0.5531073],
    [0.4172833, 0.3607284, 0.4784495],
    [0.3617796, 0.3100332, 0.4196378],
    [0.3186947, 0.2709404, 0.3737733],
    [0.2876023, 0.2406444, 0.3456693],
    [0.2668743, 0.2180923, 0.3244286],
    [0.2540525, 0.2017009, 0.3151447],
    [0.2463544, 0.1903473, 0.3114484],
    [0.2411754, 0.1822985, 0.3096348],
    [0.2364839, 0.1767183, 0.3050168],
    [0.2310486, 0.1703866, 0.3007825],
    [0.2244668, 0.1648402, 0.2927582],
    [0.2170052, 0.1592947, 0.2821405],
    [0.2093072, 0.1529659, 0.2717063],
    [0.202052, 0.1470015, 0.2614048],
    [0.195661, 0.1432228, 0.2533026],
    [0.1901314, 0.1388942, 0.2468232],
    [0.1850428, 0.1348342, 0.2391186],
    [0.1797315, 0.131845, 0.233619],
    [0.1735679, 0.1272468, 0.2254176],
    [0.1662285, 0.1220583, 0.2170434],
    [0.1578449, 0.1149286, 0.205472],
    [0.1489657, 0.10883, 0.193008],
    [0.1403532, 0.1034192, 0.1807276],
    [0.1327204, 0.0978722, 0.171121],
    [0.1265314, 0.0939661, 0.1624063],
    [0.1219366, 0.0897709, 0.156371],
    [0.1188288, 0.0854678, 0.153632],
    [0.1169571, 0.0810745, 0.1556567],
    [0.1160323, 0.0773332, 0.1581401]
  ]
};

// Model, new points per ten turns (11–30, 90–110), then mean VPC
// in three windows (1–10, 56–65, 111–120). Sample of 544 sessions.
const windowMeans = [
    ["GPT-6.2 Sol", 4.02083, 3.30026, 6.96389, 7.27222, 7.1625],
    ["Gemini 4 Neon", 4.34375, 2.51984, 7.28611, 7.17361, 6.8375],
    ["Gemini 4 Hydrogen", 3.72222, 2.36442, 6.95833, 6.35972, 5.80903],
    ["Grok 4.7", 3.57292, 2.34127, 6.79861, 6.60764, 6.34097],
    ["DeepSeek Flash", 3.65972, 2.31151, 6.88125, 6.76389, 6.51806],
    ["DeepSeek Pro", 3.26389, 2.42725, 6.80694, 6.78333, 6.57014],
    ["Qwen4-Max", 3.97917, 2.65873, 7.15278, 7.03611, 6.74861],
    ["MiMo Flash", 4.26736, 2.14286, 6.75972, 6.26736, 5.88264],
    ["GLM-5.4", 3.63889, 2.40079, 6.87222, 6.72153, 6.25069]
  ];

// Earlier context needed, recent context sufficient.
const historyUse = [
    ["Full history", 4.44, 4.88],
    ["Last 5 turns", 3.76, 4.72],
    ["Summary + last 5", 4.28, 4.76],
    ["Current message only", 3.12, 3.24]
  ];

const axis = "#92a5b1", grid = "#d9e3ea";
const label = (x, y, text, opts = "") =>
  `<text x="${x}" y="${y}" ${opts}>${text}</text>`;
const line = (x1,y1,x2,y2,stroke=grid,opts="") =>
  `<line x1="${x1}" x2="${x2}" y1="${y1}" y2="${y2}" stroke="${stroke}" ${opts}/>`;
const point = (x,y,r,color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="white" stroke-width="1.5"/>`;
const box = (x,y,w,h,fill,stroke=fill) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width=".65"/>`;
const center = 'text-anchor="middle"', end = 'text-anchor="end"';

function drawDisclosure() {
  const node = document.querySelector("#curve");
  const small = node.clientWidth < 438;
  const width = small ? 405 : 568, height = small ? 237 : 254;
  const left = 37, right = width - 22, bottom = height - 47;
  const x = turn => left + (turn - 1) * (right - left) / 119;
  const y = value => bottom - value * (bottom - 10) / 0.94;
  const curves = [
    {data:disclosure.harness, name:"Harness", color:"#4189bd", band:"#80b1d3", text:"#236792"},
    {data:disclosure.fullProfile, name:"Full-profile", color:"#e56b60", band:"#f47f72", text:"#b54037"}
  ];
  let svg = "";
  for (let i = 0; i <= 4; i++) {
    const baseline = y(i/5);
    svg += line(left,baseline,right,baseline,i===0?axis:grid) + label(left-9,baseline+5,i ? (i/5).toFixed(1) : "0",end);
  }
  for (const turn of [1,20,35,60,80,100,120]) {
    const accent = turn === 35 ? curves[1].text : turn === 120 ? curves[0].text : null;
    svg += line(x(turn),bottom,x(turn),bottom+4,axis);
    svg += label(x(turn),bottom+20,turn,center + (accent ? ` fill="${accent}" font-weight="bold"` : ""));
  }
  svg += label((right+left)/2, height-3, window.EmoLongBenchI18n.t("Dialogue turn"), center + ' font-size="16"');
  for (const {data,color,band} of curves) {
    const coordinates = col => data.map((d,i) => x(i+2).toFixed(2)+","+y(d[col]).toFixed(2));
    const shade = coordinates(1).concat(coordinates(2).reverse()).join(" ");
    const tx = x(data.length+1), ty = y(data.at(-1)[0]);
    svg += `<polygon points="${shade}" fill="${band}" fill-opacity=".25"/>`;
    svg += line(tx,ty,tx,bottom,color,'stroke-width="1.2" stroke-dasharray="3 3"');
    svg += `<polyline fill="none" points="${coordinates(0).join(" ")}" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    svg += data.length===34 ? point(tx,ty,4.8,color) : box(tx-4.2,ty-4.2,8.4,8.4,color,"white");
  }
  const hi = right-13, top = y(.52), low = x(35)+11, base = y(.12);
  svg += line(right,y(disclosure.harness.at(-1)[0])-7,right,top,curves[0].color) +
    line(right,top,hi+4,top,curves[0].color) +
    label(hi-2,top-6,window.EmoLongBenchI18n.t("Harness"),end + ' font-size="18" font-weight="bold" fill="#236792"') +
    label(hi-2,top+12,window.EmoLongBenchI18n.t("Median: 120 turns"),end + ' font-size="15"') +
    label(low,base-4,window.EmoLongBenchI18n.t("Full-profile"),'font-size="17" font-weight="bold" fill="#b54037"') +
    label(low,base+12,window.EmoLongBenchI18n.t("Median: 35 turns"),'font-size="15"');
  node.innerHTML = `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true">${svg}<g class="cursor"></g></svg>
    <div class="probe" hidden role="status"></div>`;
  const overlay = node.querySelector(".cursor"), tip = node.querySelector(".probe");
  let turn = 35;
  function select(index) {
    turn = Math.min(120, Math.max(2,index));
    const active = curves.filter(c => c.data.length >= turn-1);
    const xpos = x(turn);
    overlay.innerHTML = line(xpos,8,xpos,bottom,axis,'stroke-dasharray="3 3"') +
      active.map(c => point(xpos,y(c.data[turn-2][0]),5,c.color)).join("");
    const turnLabel = window.EmoLongBenchI18n.locale === "zh" ? `第 ${turn} 轮` : `Turn ${turn}`;
    tip.innerHTML = `<b>${turnLabel}</b>` + active.map(c =>
      `<div><span style="color:${c.text}">${window.EmoLongBenchI18n.t(c.name)}</span> ${c.data[turn-2][0].toFixed(3)}</div>`).join("");
    tip.hidden = false;
    const l = xpos/width * node.clientWidth, edge = node.clientWidth - tip.offsetWidth;
    tip.style.left = Math.max(0, Math.min(edge,l < node.clientWidth/2 ? l+12 : l-tip.offsetWidth-12)) + "px";
  }
  const dismiss = () => {tip.hidden = true; overlay.innerHTML = "";};
  const explore = event => {
    const rect = node.getBoundingClientRect();
    const xval = (event.clientX-rect.left)*width/rect.width;
    select(Math.round(1+119*(xval-left)/(right-left)));
  };
  node.onpointermove = e => {if (e.pointerType !== "touch") explore(e);};
  node.onpointerdown = explore;
  node.onpointerleave = e => {if (e.pointerType !== "touch") dismiss();};
  node.onblur = dismiss;
  node.onfocus = () => {if (node.matches(":focus-visible")) select(turn);};
  node.onkeydown = e => {
    const dest = {ArrowLeft:turn-1,ArrowRight:turn+1,Home:2,End:120};
    if (Object.hasOwn(dest,e.key)) { e.preventDefault(); select(dest[e.key]); }
    if (e.key === "Escape") dismiss();
  };
}

const blue = ["#80b1d3","#3b83b5"], teal = ["#8dd1c6","#36988b"];
const orange = ["#fbb463","#c08236"], coral = ["#f47f72","#c85c52"];
function legend(x, text, [fill,border]) {
  return box(x,9,16,10,fill,border) + label(x+22,19,text);
}
function figure(target, body, title) {
  document.getElementById(target).innerHTML =
    `<svg viewBox="0 0 378 260" role="img" aria-label="${title}">${body}</svg>`;
}
function windowFigure(isVPC) {
  const min = isVPC ? 5.5 : 0, max = isVPC ? 7.5 : 5;
  const x = v => 132 + (v-min)/(max-min)*227;
  const series = [...windowMeans].sort((a,b) => isVPC ? b[5]-a[5] : b[1]-a[1]);
  const c1 = orange, c2 = coral;
  let svg = isVPC
    ? point(141,14,5.7,blue[1]) + label(152,19,"Turns 1–10") +
        box(244,10,8,8,...teal) + label(259,19,"Turns 111–120")
    : legend(128,"Turns 11–30",c1) + legend(247,"Turns 90–110",c2);
  for (let v = min; v <= max; v += isVPC ? .5 : 1) {
    svg += line(x(v),31,x(v),232, v===min ? axis : grid) + label(x(v),250, isVPC ? v.toFixed(1) : v,center);
  }
  svg += line(132,232,359,232,axis);
  series.forEach((row,i) => {
    const cy = 42 + i*22.1;
    const a = row[isVPC ? 3 : 1], b = row[isVPC ? 5 : 2];
    const marks = isVPC ?
      line(x(a),cy,x(b),cy,"#95acbe",'stroke-width="1.8"') +
        point(x(a),cy,5.2,blue[1]) +
        box(x(b)-3.75,cy-3.75,7.5,7.5,...teal)
      : box(132,cy-7.5,x(a)-132,6.8,...c1) + box(132,cy+.7,x(b)-132,6.8,...c2);
    svg += `<g><title>${row[0]} · ${a.toFixed(2)} → ${b.toFixed(2)}</title>` +
      label(124,cy+5,row[0],end) + marks + "</g>";
  });
  figure(isVPC ? "vpc-plot" : "pace-plot",svg,
         isVPC ? "Mean VPC score for the first and final ten turns by model, on a scale of 1 to 9." :
         "New details disclosed per ten turns by model. All nine models show a decline.");
}
function historyFigure() {
  const y = v => 201 - v*31;
  let svg = legend(17,"Earlier context needed",blue) + legend(188,"Recent context sufficient",orange);
  for (let v = 0; v <= 5; v++) svg += line(34,y(v),369,y(v)) + label(27,y(v)+5,v,end);
  svg += line(34,39,34,201,axis) + line(34,201,369,201,axis);
  const labels = [["Full","history"], ["Last","5 turns"], ["Summary","+ last 5"], ["Current","message"]];
  historyUse.forEach(([name,a,b], i) => {
    const x = 78+i*81;
    svg += `<g><title>${name} · ${a.toFixed(2)} and ${b.toFixed(2)}</title>` +
      box(x-26,y(a),25,201-y(a),...blue) + box(x+1,y(b),25,201-y(b),...orange) +
      label(x,221,labels[i][0],center) + label(x,239,labels[i][1],center) + "</g>";
  });
  figure("history-plot", svg, "Context use scores on a scale of 1 to 5. " + historyUse.map(r => r.join(", ")).join(". "));
}

// VPC by model, LOWESS-smoothed at integer turns 1–120.
// 544 full-length sessions, equal profile weights, local linear span 0.5.
const trajectories = [
  { label: "GPT-6.2 Sol", color: "#3F85B6", dash: "", values: [
    7.00162, 7.00785, 7.01394, 7.01990, 7.02572, 7.03141, 7.03697, 7.04242, 7.04775, 7.05298,
    7.05811, 7.06315, 7.06812, 7.07301, 7.07785, 7.08263, 7.08738, 7.09209, 7.09678, 7.10144,
    7.10609, 7.11071, 7.11530, 7.11984, 7.12431, 7.12865, 7.13280, 7.13661, 7.13984, 7.14220,
    7.14313, 7.14401, 7.14486, 7.14571, 7.14659, 7.14757, 7.14868, 7.14995, 7.15138, 7.15296,
    7.15469, 7.15660, 7.15871, 7.16101, 7.16355, 7.16634, 7.16940, 7.17272, 7.17631, 7.18014,
    7.18422, 7.18859, 7.19328, 7.19829, 7.20363, 7.20927, 7.21516, 7.22123, 7.22741, 7.23364,
    7.23984, 7.24595, 7.25191, 7.25764, 7.26307, 7.26817, 7.27292, 7.27728, 7.28125, 7.28483,
    7.28803, 7.29094, 7.29362, 7.29613, 7.29855, 7.30090, 7.30319, 7.30545, 7.30769, 7.30991,
    7.31208, 7.31418, 7.31620, 7.31811, 7.31984, 7.32134, 7.32256, 7.32345, 7.32400, 7.32421,
    7.32408, 7.32239, 7.31984, 7.31659, 7.31286, 7.30879, 7.30450, 7.30005, 7.29549, 7.29084,
    7.28614, 7.28139, 7.27660, 7.27178, 7.26693, 7.26206, 7.25717, 7.25225, 7.24730, 7.24232,
    7.23730, 7.23223, 7.22711, 7.22192, 7.21666, 7.21133, 7.20591, 7.20040, 7.19479, 7.18907,
  ] },
  { label: "Gemini 4 Neon", color: "#3B9385", dash: "", values: [
    7.31213, 7.31095, 7.30974, 7.30849, 7.30721, 7.30590, 7.30456, 7.30320, 7.30182, 7.30041,
    7.29899, 7.29755, 7.29610, 7.29464, 7.29317, 7.29171, 7.29025, 7.28880, 7.28736, 7.28594,
    7.28454, 7.28314, 7.28174, 7.28032, 7.27888, 7.27738, 7.27579, 7.27406, 7.27211, 7.26986,
    7.26676, 7.26349, 7.26006, 7.25649, 7.25280, 7.24901, 7.24514, 7.24124, 7.23737, 7.23362,
    7.23001, 7.22658, 7.22335, 7.22031, 7.21744, 7.21468, 7.21198, 7.20929, 7.20655, 7.20373,
    7.20077, 7.19769, 7.19449, 7.19113, 7.18757, 7.18376, 7.17969, 7.17536, 7.17083, 7.16615,
    7.16140, 7.15661, 7.15183, 7.14710, 7.14247, 7.13798, 7.13367, 7.12955, 7.12561, 7.12183,
    7.11815, 7.11455, 7.11099, 7.10742, 7.10379, 7.10006, 7.09617, 7.09209, 7.08776, 7.08318,
    7.07834, 7.07326, 7.06798, 7.06252, 7.05693, 7.05124, 7.04549, 7.03975, 7.03409, 7.02854,
    7.02309, 7.01732, 7.01126, 7.00486, 6.99817, 6.99124, 6.98414, 6.97690, 6.96953, 6.96206,
    6.95449, 6.94685, 6.93912, 6.93133, 6.92349, 6.91559, 6.90765, 6.89966, 6.89164, 6.88359,
    6.87551, 6.86740, 6.85927, 6.85110, 6.84292, 6.83470, 6.82646, 6.81819, 6.80987, 6.80150,
  ] },
  { label: "Qwen4-Max", color: "#8B861D", dash: "", values: [
    7.15310, 7.15024, 7.14741, 7.14462, 7.14186, 7.13914, 7.13647, 7.13384, 7.13126, 7.12873,
    7.12625, 7.12384, 7.12148, 7.11917, 7.11692, 7.11473, 7.11260, 7.11051, 7.10846, 7.10644,
    7.10444, 7.10243, 7.10039, 7.09828, 7.09605, 7.09368, 7.09111, 7.08830, 7.08521, 7.08195,
    7.07988, 7.07813, 7.07666, 7.07544, 7.07444, 7.07362, 7.07298, 7.07251, 7.07215, 7.07186,
    7.07158, 7.07125, 7.07080, 7.07016, 7.06925, 7.06798, 7.06627, 7.06407, 7.06135, 7.05808,
    7.05428, 7.05006, 7.04554, 7.04082, 7.03597, 7.03104, 7.02603, 7.02095, 7.01582, 7.01063,
    7.00540, 7.00014, 6.99485, 6.98955, 6.98423, 6.97887, 6.97343, 6.96789, 6.96223, 6.95646,
    6.95059, 6.94472, 6.93895, 6.93337, 6.92806, 6.92311, 6.91862, 6.91466, 6.91127, 6.90848,
    6.90628, 6.90462, 6.90342, 6.90262, 6.90210, 6.90178, 6.90157, 6.90136, 6.90108, 6.90065,
    6.90001, 6.89856, 6.89609, 6.89285, 6.88910, 6.88503, 6.88075, 6.87635, 6.87187, 6.86735,
    6.86282, 6.85828, 6.85374, 6.84921, 6.84468, 6.84015, 6.83561, 6.83107, 6.82650, 6.82190,
    6.81727, 6.81258, 6.80784, 6.80304, 6.79816, 6.79319, 6.78812, 6.78295, 6.77765, 6.77223,
  ] },
  { label: "DeepSeek Pro", color: "#A26622", dash: "6 3.3", values: [
    6.79977, 6.80404, 6.80831, 6.81258, 6.81685, 6.82111, 6.82536, 6.82959, 6.83380, 6.83798,
    6.84215, 6.84628, 6.85040, 6.85449, 6.85856, 6.86262, 6.86666, 6.87071, 6.87476, 6.87883,
    6.88292, 6.88702, 6.89115, 6.89530, 6.89947, 6.90368, 6.90792, 6.91222, 6.91659, 6.92101,
    6.92303, 6.92450, 6.92538, 6.92564, 6.92530, 6.92441, 6.92302, 6.92119, 6.91898, 6.91651,
    6.91385, 6.91106, 6.90819, 6.90525, 6.90229, 6.89933, 6.89633, 6.89327, 6.89007, 6.88667,
    6.88300, 6.87905, 6.87483, 6.87031, 6.86554, 6.86053, 6.85534, 6.85001, 6.84459, 6.83912,
    6.83366, 6.82825, 6.82296, 6.81786, 6.81300, 6.80844, 6.80420, 6.80028, 6.79667, 6.79334,
    6.79030, 6.78759, 6.78523, 6.78320, 6.78143, 6.77984, 6.77837, 6.77691, 6.77537, 6.77367,
    6.77173, 6.76952, 6.76701, 6.76423, 6.76117, 6.75784, 6.75425, 6.75043, 6.74641, 6.74226,
    6.73801, 6.73297, 6.72754, 6.72169, 6.71551, 6.70910, 6.70251, 6.69579, 6.68897, 6.68205,
    6.67506, 6.66801, 6.66089, 6.65371, 6.64647, 6.63919, 6.63186, 6.62448, 6.61706, 6.60960,
    6.60210, 6.59456, 6.58698, 6.57936, 6.57170, 6.56399, 6.55624, 6.54843, 6.54056, 6.53262,
  ] },
  { label: "DeepSeek Flash", color: "#D2852D", dash: "", values: [
    6.89560, 6.89396, 6.89234, 6.89074, 6.88916, 6.88759, 6.88604, 6.88451, 6.88299, 6.88150,
    6.88003, 6.87858, 6.87716, 6.87578, 6.87442, 6.87309, 6.87180, 6.87054, 6.86931, 6.86812,
    6.86695, 6.86579, 6.86463, 6.86346, 6.86225, 6.86099, 6.85965, 6.85821, 6.85667, 6.85508,
    6.85397, 6.85290, 6.85183, 6.85067, 6.84942, 6.84810, 6.84674, 6.84534, 6.84393, 6.84253,
    6.84114, 6.83976, 6.83836, 6.83693, 6.83541, 6.83374, 6.83185, 6.82964, 6.82704, 6.82399,
    6.82047, 6.81655, 6.81230, 6.80778, 6.80303, 6.79811, 6.79308, 6.78796, 6.78279, 6.77758,
    6.77232, 6.76704, 6.76177, 6.75656, 6.75145, 6.74644, 6.74153, 6.73669, 6.73189, 6.72708,
    6.72225, 6.71743, 6.71268, 6.70805, 6.70360, 6.69937, 6.69536, 6.69159, 6.68807, 6.68479,
    6.68171, 6.67883, 6.67616, 6.67366, 6.67135, 6.66920, 6.66719, 6.66532, 6.66357, 6.66194,
    6.66040, 6.65863, 6.65606, 6.65276, 6.64893, 6.64472, 6.64022, 6.63553, 6.63069, 6.62575,
    6.62072, 6.61564, 6.61052, 6.60536, 6.60017, 6.59495, 6.58971, 6.58444, 6.57916, 6.57386,
    6.56853, 6.56318, 6.55779, 6.55237, 6.54690, 6.54137, 6.53579, 6.53013, 6.52438, 6.51854,
  ] },
  { label: "Grok 4.7", color: "#726CB2", dash: "", values: [
    6.76985, 6.76604, 6.76228, 6.75859, 6.75498, 6.75144, 6.74797, 6.74458, 6.74126, 6.73803,
    6.73488, 6.73180, 6.72878, 6.72583, 6.72292, 6.72006, 6.71721, 6.71437, 6.71152, 6.70864,
    6.70573, 6.70275, 6.69969, 6.69654, 6.69326, 6.68985, 6.68630, 6.68260, 6.67883, 6.67520,
    6.67218, 6.66928, 6.66649, 6.66379, 6.66118, 6.65870, 6.65644, 6.65441, 6.65264, 6.65110,
    6.64974, 6.64850, 6.64731, 6.64610, 6.64483, 6.64349, 6.64209, 6.64066, 6.63920, 6.63770,
    6.63617, 6.63463, 6.63307, 6.63143, 6.62964, 6.62762, 6.62535, 6.62279, 6.61992, 6.61677,
    6.61337, 6.60979, 6.60613, 6.60251, 6.59901, 6.59570, 6.59263, 6.58978, 6.58706, 6.58441,
    6.58178, 6.57916, 6.57655, 6.57396, 6.57133, 6.56865, 6.56585, 6.56288, 6.55970, 6.55625,
    6.55248, 6.54838, 6.54397, 6.53929, 6.53443, 6.52947, 6.52446, 6.51944, 6.51444, 6.50953,
    6.50472, 6.50079, 6.49604, 6.49056, 6.48453, 6.47811, 6.47143, 6.46455, 6.45755, 6.45046,
    6.44332, 6.43614, 6.42894, 6.42173, 6.41452, 6.40730, 6.40009, 6.39289, 6.38568, 6.37848,
    6.37127, 6.36406, 6.35684, 6.34960, 6.34233, 6.33501, 6.32764, 6.32020, 6.31268, 6.30507,
  ] },
  { label: "GLM-5.4", color: "#D23D2D", dash: "", values: [
    6.90577, 6.90491, 6.90401, 6.90308, 6.90212, 6.90111, 6.90006, 6.89896, 6.89780, 6.89658,
    6.89530, 6.89396, 6.89256, 6.89110, 6.88959, 6.88804, 6.88644, 6.88481, 6.88314, 6.88143,
    6.87970, 6.87794, 6.87614, 6.87431, 6.87244, 6.87053, 6.86858, 6.86658, 6.86450, 6.86232,
    6.85805, 6.85373, 6.84935, 6.84488, 6.84030, 6.83561, 6.83080, 6.82590, 6.82091, 6.81586,
    6.81075, 6.80556, 6.80026, 6.79473, 6.78889, 6.78263, 6.77588, 6.76857, 6.76065, 6.75209,
    6.74289, 6.73315, 6.72301, 6.71262, 6.70211, 6.69157, 6.68107, 6.67064, 6.66031, 6.65016,
    6.64022, 6.63052, 6.62102, 6.61170, 6.60256, 6.59359, 6.58478, 6.57605, 6.56733, 6.55853,
    6.54957, 6.54042, 6.53110, 6.52167, 6.51216, 6.50265, 6.49318, 6.48381, 6.47464, 6.46574,
    6.45721, 6.44910, 6.44146, 6.43430, 6.42759, 6.42132, 6.41548, 6.41006, 6.40501, 6.40028,
    6.39579, 6.39146, 6.38670, 6.38151, 6.37600, 6.37024, 6.36429, 6.35820, 6.35201, 6.34573,
    6.33940, 6.33301, 6.32658, 6.32012, 6.31363, 6.30712, 6.30059, 6.29404, 6.28748, 6.28092,
    6.27434, 6.26776, 6.26117, 6.25457, 6.24794, 6.24130, 6.23463, 6.22792, 6.22117, 6.21437,
  ] },
  { label: "MiMo Flash", color: "#A6A123", dash: "8 3.6", values: [
    6.86771, 6.85377, 6.83974, 6.82564, 6.81147, 6.79724, 6.78294, 6.76858, 6.75416, 6.73968,
    6.72514, 6.71056, 6.69593, 6.68127, 6.66659, 6.65189, 6.63718, 6.62247, 6.60775, 6.59304,
    6.57834, 6.56364, 6.54894, 6.53420, 6.51939, 6.50446, 6.48933, 6.47390, 6.45803, 6.44160,
    6.42507, 6.40891, 6.39321, 6.37801, 6.36335, 6.34924, 6.33566, 6.32263, 6.31017, 6.29833,
    6.28712, 6.27651, 6.26642, 6.25677, 6.24747, 6.23848, 6.22979, 6.22141, 6.21331, 6.20543,
    6.19765, 6.18997, 6.18235, 6.17480, 6.16737, 6.16009, 6.15301, 6.14614, 6.13951, 6.13319,
    6.12722, 6.12163, 6.11636, 6.11138, 6.10661, 6.10201, 6.09754, 6.09315, 6.08874, 6.08424,
    6.07961, 6.07488, 6.07010, 6.06526, 6.06039, 6.05547, 6.05047, 6.04540, 6.04027, 6.03514,
    6.03005, 6.02504, 6.02017, 6.01548, 6.01100, 6.00678, 6.00285, 5.99921, 5.99583, 5.99266,
    5.98961, 5.98561, 5.98150, 5.97724, 5.97286, 5.96837, 5.96382, 5.95920, 5.95452, 5.94980,
    5.94501, 5.94018, 5.93528, 5.93032, 5.92530, 5.92022, 5.91508, 5.90988, 5.90462, 5.89931,
    5.89395, 5.88855, 5.88310, 5.87761, 5.87209, 5.86653, 5.86093, 5.85529, 5.84962, 5.84390,
  ] },
  { label: "Gemini 4 Hydrogen", color: "#30786C", dash: "8 3.6", values: [
    7.05041, 7.03039, 7.01038, 6.99037, 6.97037, 6.95038, 6.93041, 6.91045, 6.89052, 6.87061,
    6.85074, 6.83092, 6.81114, 6.79142, 6.77177, 6.75220, 6.73272, 6.71334, 6.69406, 6.67489,
    6.65583, 6.63689, 6.61804, 6.59929, 6.58060, 6.56196, 6.54331, 6.52462, 6.50581, 6.48687,
    6.47104, 6.45589, 6.44149, 6.42792, 6.41524, 6.40345, 6.39251, 6.38235, 6.37290, 6.36411,
    6.35592, 6.34829, 6.34117, 6.33451, 6.32823, 6.32226, 6.31649, 6.31083, 6.30523, 6.29965,
    6.29408, 6.28856, 6.28311, 6.27775, 6.27247, 6.26731, 6.26224, 6.25725, 6.25239, 6.24769,
    6.24320, 6.23888, 6.23469, 6.23055, 6.22637, 6.22208, 6.21763, 6.21299, 6.20814, 6.20304,
    6.19767, 6.19202, 6.18611, 6.17995, 6.17357, 6.16702, 6.16034, 6.15359, 6.14682, 6.14008,
    6.13346, 6.12700, 6.12071, 6.11460, 6.10865, 6.10282, 6.09708, 6.09137, 6.08560, 6.07967,
    6.07350, 6.06442, 6.05526, 6.04605, 6.03680, 6.02751, 6.01819, 6.00881, 5.99937, 5.98987,
    5.98030, 5.97066, 5.96093, 5.95112, 5.94123, 5.93126, 5.92119, 5.91105, 5.90084, 5.89055,
    5.88018, 5.86975, 5.85925, 5.84869, 5.83807, 5.82740, 5.81667, 5.80589, 5.79507, 5.78421,
  ] },
];

// Keep the measured values separate from this layout. The model labels fan out
// at the right edge so nearly equal final scores don't obscure one another.
function drawHorizon() {
  const node = document.querySelector("#horizon");
  const compact = node.clientWidth < 475;
  const width = compact ? 427 : 596;
  const height = compact ? 285 : 271;
  const left = compact ? 52 : 56, right = width - (compact ? 148 : 163);
  const top = 12, bottom = height-46, labelX = right + (compact ? 17 : 24);
  const x = t => left + (right-left)*(t-1)/119;
  const y = v => bottom - (bottom-top)*(v-5.55)/1.95;
  const rowY = i => top + 10 + i*(bottom-top-20)/(trajectories.length-1);
  let svg = "";
  for (const v of [5.6,6.0,6.4,6.8,7.2]) {
    svg += line(left,y(v),right,y(v)) + label(left-7,y(v)+5,v.toFixed(1),end);
  }
  svg += line(left,top,left,bottom,axis) + line(left,bottom,right,bottom,axis);
  for (const t of [1,30,60,90,120]) {
    svg += line(x(t),bottom,x(t),bottom+4,axis) + label(x(t),bottom+20,t,center);
  }
  const mid = (top+bottom)/2;
  svg += label(14,mid,"VPC (1–9)",center+` transform="rotate(-90 14 ${mid})" font-size="16"`);
  svg += label((left+right)/2,height-3,window.EmoLongBenchI18n.t("Conversation turn"),center+' font-size="16" class="turn-title"');
  trajectories.forEach(({label:name,color,dash,values}, i) => {
    const coords = values.map((value,idx) => x(idx+1).toFixed(2)+","+y(value).toFixed(2));
    const row = rowY(i);
    svg += `<g class="trajectory">
      <polyline class="data-line" points="${coords.join(" ")}" fill="none" stroke="${color}" stroke-width="2.6"
        stroke-linejoin="round" stroke-dasharray="${dash || "none"}"/>
      <path d="M ${right+1} ${y(values[119])} L ${labelX-10} ${row} H ${labelX-4}" stroke="${color}" fill="none" stroke-width="1.35"/>
      <g class="series-name">
        <rect x="${right+1}" y="${row-11}" width="${width-right}" height="22" fill="transparent"/>
        ${label(labelX,row+5,name,'class="model-label"')}
        ${label(width-1,row+5,"",end+' class="series-value" font-weight="bold"')}
      </g></g>`;
  });
  node.innerHTML = `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true">${svg}<g class="turn-marker"></g></svg>
    <span class="visually-hidden" role="status"></span>`;
  const groups = [...node.querySelectorAll(".trajectory")];
  const marker = node.querySelector(".turn-marker");
  const title = node.querySelector(".turn-title");
  const status = node.querySelector("[role=status]");
  let turn = null, highlight = null;
  function update(t, id) {
    if (turn === t && highlight === id) return;
    turn = t;
    highlight = id;
    const reading = t !== null;
    title.textContent = reading
      ? (window.EmoLongBenchI18n.locale === "zh" ? `第 ${t} 轮 · 平滑 VPC` : `Turn ${t} · Smoothed VPC`)
      : window.EmoLongBenchI18n.t("Conversation turn");
    marker.innerHTML = reading ? line(x(t),top,x(t),bottom,axis,'stroke-dasharray="3 3"') : "";
    const descriptions = [];
    groups.forEach((group,i) => {
      const model = trajectories[i];
      const muted = id !== null && id !== i;
      const name = group.querySelector(".model-label");
      const value = group.querySelector(".series-value");
      const shortName = model.label.replace("Gemini 4 ","Gemini ").replace("DeepSeek ","DS ");
      group.classList.toggle("muted", muted);
      group.classList.toggle("selected", id === i);
      name.textContent = reading ? shortName : model.label;
      name.setAttribute("font-size",reading ? (compact ? 12.8 : 13.6) : (compact ? 14.5 : 15.6));
      value.setAttribute("font-size",compact ? 13.6 : 14.5);
      value.textContent = reading ? model.values[t-1].toFixed(2) : "";
      if (!muted && reading) {
        marker.insertAdjacentHTML("beforeend",point(x(t),y(model.values[t-1]),id === i ? 4.9 : 3.5,model.color));
      }
      if (!muted) descriptions.push(model.label + " " + value.textContent);
    });
    status.textContent = reading
      ? (window.EmoLongBenchI18n.locale === "zh" ? `第 ${t} 轮。 ` : `Turn ${t}. `) + descriptions.join(", ")
      : (id !== null ? trajectories[id].label : "");
  }
  function inspect(e) {
    const rect = node.getBoundingClientRect();
    const px = (e.clientX-rect.left)*width/rect.width, py = (e.clientY-rect.top)*height/rect.height;
    if (py < top-6 || py > bottom+5 || px < left-5) return update(null,null);
    if (px > right+4) {
      const i = Math.round((py-rowY(0))/(rowY(1)-rowY(0)));
      return update(null, Math.max(0,Math.min(groups.length-1,i)));
    }
    const t = Math.max(1,Math.min(120,Math.round(1+(px-left)/(right-left)*119)));
    update(t,null);
  }
  node.onpointermove = inspect;
  node.onpointerdown = inspect;
  node.onpointerleave = e => { if(e.pointerType !== "touch") update(null,null); };
  node.onblur = () => update(null,null);
  node.onkeydown = e => {
    const next = {ArrowLeft:(turn ?? 121)-1, ArrowRight:(turn ?? 0)+1, Home:1, End:120};
    if (Object.hasOwn(next,e.key)) {
      e.preventDefault();
      update(Math.min(120,Math.max(1,next[e.key])), highlight);
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const n = groups.length;
      update(turn, e.key === "ArrowUp" ? ((highlight ?? 0)+n-1)%n : ((highlight ?? -1)+1)%n);
    } else if (e.key === "Escape") update(null,null);
  };
}

function observePlot(selector, breakpoint, render) {
  const node = document.querySelector(selector);
  let compact;
  function resize() {
    if (node.clientWidth === 0) return;
    const now = node.clientWidth < breakpoint;
    if (now !== compact) { compact = now; render(); }
  }
  resize();
  new ResizeObserver(resize).observe(node);
}
observePlot("#horizon",475,drawHorizon);
observePlot("#curve",438,drawDisclosure);
document.addEventListener("emolongbench:language", () => {
  const horizon = document.querySelector("#horizon");
  const curve = document.querySelector("#curve");
  if (horizon?.clientWidth) drawHorizon();
  if (curve?.clientWidth) drawDisclosure();
});
