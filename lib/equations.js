/* Equations explained piece by piece: hover (or tap) one in a lesson, cheat sheet or Key facts.
   Lectures 3, 7 and 8 (lecture 1 has its own explainer, lib/mathx.js). Kept apart from the lecture files,
   so re-importing the notes never wipes it. Facts follow the slides.
   Entry: [patterns, title, parts [[piece, meaning]], what it says]. In a pattern a space means "any or no
   spaces" and "-" also matches the minus sign. app.js calls GEOEqn.apply() after each lecture is drawn. */
(function(){
"use strict";

var E={
t3:[
  [["T = h² \\+ hk \\+ k²(, e\\.g\\. h ?= ?4, k ?= ?2 → T ?= ?28)?"],"Triangulation number T",
    [["T","describes the size of an icosahedral capsid"],["h","steps from one pentamer in a straight line"],["k","steps after the turn, up to the next pentamer"]],
    "Slide example: h = 4 and k = 2 gives 4² + (4 × 2) + 2² = 16 + 8 + 4 = 28."]
],
t7:[
  [["Fe²⁺ → Fe³⁺"],"Oxidation of iron",
    [["Fe²⁺","iron ion with charge 2+"],["→","loses one electron"],["Fe³⁺","iron ion with charge 3+, now oxidised"]],
    "Oxidation = removal of electrons. Whatever takes that electron is reduced, so the two always happen together."],
  [["A \\+ e⁻ \\+ H⁺ → AH"],"Reduction by adding hydrogen",
    [["A","any molecule"],["e⁻","an electron"],["H⁺","a proton, freely available in water"],["AH","A with one hydrogen atom added"]],
    "Electron + proton = a hydrogen atom. Hydrogenation = reduction; dehydrogenation = oxidation."],
  [["A-H \\+ B-OH \\+ ATP → A-B \\+ ADP \\+ Pi \\+ H₂O"],"Net condensation paid for by ATP",
    [["A–H, B–OH","the two molecules to be joined"],["ATP","supplies the energy"],["A–B","the joined product"],["ADP + Pi","what is left of ATP: one phosphate has come off"],["H₂O","water released by the condensation"]],
    "Joining A and B alone needs energy, so it is coupled to splitting ATP."],
  [["B-OH \\+ ATP → B-O-PO₃"],"Step 1: activation",
    [["B–OH","the first molecule"],["ATP","gives its terminal phosphate"],["B–O–PO₃","high-energy intermediate (ADP is released)"]],"The energy of ATP is now stored on B."],
  [["A-H \\+ B-O-PO₃ → A-B \\+ Pi"],"Step 2: condensation",
    [["A–H","the second molecule"],["B–O–PO₃","the high-energy intermediate from step 1"],["A–B","the joined product"],["Pi","the phosphate leaves"]],"Losing the phosphate drives the joining."],
  [["A-H \\+ B-OH → A-B \\+ H₂O"],"Condensation",
    [["A–H, B–OH","two molecules"],["A–B","joined into one"],["H₂O","one water molecule comes out"]],"Energetically unfavourable on its own, so cells use ATP to make it happen."],
  [["2 e⁻ \\+ H⁺ \\(= hydride ion H⁻\\)"],"Hydride ion",
    [["2 e⁻","two high-energy electrons"],["H⁺","one proton"],["H⁻","together: a hydride ion"]],"NAD⁺ takes this and becomes NADH; NADP⁺ becomes NADPH."],
  [["O₂ \\+ 4 H⁺ → 2 H₂O"],"Last step of the respiratory chain",
    [["O₂","oxygen, the final electron acceptor"],["4 H⁺","four protons (4 electrons arrive from the chain too)"],["2 H₂O","two water molecules"]],
    "Done by cytochrome c oxidase."]
],
t8:[
  [["6 CO₂ \\+ 12 H₂O \\+ light energy → C₆H₁₂O₆ \\+ 6 O₂ \\+ 6 H₂O"],"Photosynthesis, overall",
    [["6 CO₂","six carbon dioxide: the carbon for the sugar"],["12 H₂O","twelve water: used in the light reactions"],["light energy","captured in the thylakoids"],["C₆H₁₂O₆","glucose: the energy is now stored in its bonds"],["6 O₂","oxygen, released as a by-product"],["6 H₂O","water on the product side"]],
    "Light energy becomes chemical energy. Check the atoms: 6 C, 24 H and 24 O on each side."],
  [["2 H₂O → 4 H⁺ \\+ 4 e⁻ \\+ O₂"],"Water photolysis",
    [["2 H₂O","two water molecules are split"],["4 H⁺","protons released"],["4 e⁻","electrons that refill P680⁺"],["O₂","the oxygen released by photosynthesis"]],
    "Happens at the oxygen-evolving complex of photosystem II."],
  [["ADP \\+ P → ATP"],"Photophosphorylation",
    [["ADP","two phosphates"],["P","one more phosphate"],["ATP","three phosphates: stored energy"]],"Made in the stroma by ATP synthase, driven by the H⁺ gradient across the thylakoid membrane."],
  [["CO₂ \\(1C\\) \\+ ribulose-1,5-bisphosphate \\(RuBP, 5C\\) → unstable 6C → 2 × 3-phosphoglycerate \\(3C\\)"],"Carbon fixation",
    [["CO₂ (1C)","one carbon from the air"],["RuBP (5C)","the five-carbon acceptor"],["unstable 6C","1 + 5 carbons, splits at once"],["2 × 3C","two molecules of 3-phosphoglycerate"]],"Enzyme: RuBisCO."],
  [["3-phosphoglycerate \\+ ATP → 1,3-bisphosphoglycerate"],"Calvin cycle reduction, step 1",
    [["3-phosphoglycerate","3 carbons, from carbon fixation"],["ATP","gives a phosphate"],["1,3-bisphosphoglycerate","3 carbons with two phosphates"]],"Phosphorylation, done by a kinase."],
  [["1,3-bisphosphoglycerate \\+ NADPH → glyceraldehyde-3-phosphate \\(G3P\\)"],"Calvin cycle reduction, step 2",
    [["1,3-bisphosphoglycerate","from step 1"],["NADPH","gives high-energy electrons"],["G3P","the three-carbon sugar"]],"Redox reaction, done by a dehydrogenase."],
  [["5 G3P \\+ 3 ATP → 3 RuBP","5 G3P → 3 RuBP"],"Regenerating RuBP",
    [["5 G3P","five 3-carbon sugars = 15 carbons"],["ATP","energy for the rearrangement"],["3 RuBP","three 5-carbon acceptors = 15 carbons"]],"The carbons are only rearranged, so the cycle can run again."],
  [["3 CO₂ \\+ 3 RuBP → 6 × 3-phosphoglycerate"],"Fixation, for three CO₂",
    [["3 CO₂","3 carbons"],["3 RuBP","3 × 5 = 15 carbons"],["6 × 3-phosphoglycerate","6 × 3 = 18 carbons"]],"Enzyme: RuBisCO."],
  [["6 ATP \\+ 6 NADPH → 6 G3P"],"Reduction, for three CO₂",
    [["6 ATP, 6 NADPH","from the light reactions"],["6 G3P","one leaves the cycle, five go to remake RuBP"]],""]
]
};

function toRe(src){return src.replace(/-/g,"[-−–]").replace(/ /g,"\\s*")}
var LIST={},BY={};
Object.keys(E).forEach(function(t){
  LIST[t]=E[t].map(function(r,i){
    var id=t+"-"+i;
    BY[id]={term:r[1],parts:r[2],mean:r[3]};
    return {id:id,res:r[0].map(function(s){return new RegExp(toRe(s),"g")})};
  });
});

/* Find each equation in a block's text (it may cross bold tags) and wrap the text pieces. */
function mark(block,list){
  var nodes=[],text="",w=document.createTreeWalker(block,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){
    if(n.parentNode.closest(".eqn, button, input, select, .opts, .chk"))continue;
    nodes.push({n:n,at:text.length});text+=n.nodeValue;
  }
  var hits=[];
  list.forEach(function(q){q.res.forEach(function(re){
    var m;re.lastIndex=0;
    while((m=re.exec(text))){
      var a=m.index,b=a+m[0].length;
      if(!hits.some(function(h){return a<h.b&&b>h.a}))hits.push({a:a,b:b,id:q.id});
    }
  })});
  hits.sort(function(x,y){return y.a-x.a});   /* from the end, so earlier offsets stay valid */
  hits.forEach(function(h){
    var first=null;
    for(var i=nodes.length-1;i>=0;i--){
      var node=nodes[i].n,s=nodes[i].at,from=Math.max(0,h.a-s),to=Math.min(node.nodeValue.length,h.b-s);
      if(to<=from)continue;
      if(to<node.nodeValue.length)node.splitText(to);
      var mid=from>0?node.splitText(from):node;
      var span=document.createElement("span");
      span.className="gl eqn";span.setAttribute("data-eq",h.id);
      mid.parentNode.insertBefore(span,mid);span.appendChild(mid);
      /* a bold word pop-up around the equation would compete with this one */
      var outer=span.parentNode.closest(".gl:not(.eqn)");
      if(outer){outer.classList.remove("gl");["tabindex","role","data-gl"].forEach(function(k){outer.removeAttribute(k)})}
      first=span;
    }
    if(first){first.setAttribute("tabindex","0");first.setAttribute("role","button")}
  });
}

window.GEOEqn={
  get:function(id){return BY[id]||null},
  apply:function(root,lecture){
    var list=LIST[lecture];if(!root||!list)return;
    Array.prototype.forEach.call(root.querySelectorAll("li, p, td"),function(b){if(!b.querySelector("li, p, td"))mark(b,list)});
  }
};
})();
