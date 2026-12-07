/* Math explainer: finds equation-like text in a lesson (2n = 4x = 20, 2n−1, 1 pg DNA = 978 Mbp),
   explains each part on hover or tap, and adds a "Math explainer" button with a part-by-part reader,
   a chromosome builder, a DNA-amount converter and practice. Self-contained plain script.
   To switch it on for another lecture, add its id to LECTURES. Wording follows lecture 1, slides 8-26. */
(function(){
"use strict";
var LECTURES=["t1"];

var NUM="\\d+(?:[.,]\\d+)?";
var RE=new RegExp([
  "1 pg(?: of)?(?: DNA)? = 978 Mbp",
  NUM+" pg(?:\\/1C)?",
  "\\b2n ?[−+\\-] ?\\d(?!\\d)",
  "\\b\\d?[nx](?: ?[=<>] ?(?:\\d+[nx]?\\b|[nx]\\b))+",
  "\\b[2-8][nx]\\b"
].join("|"),"g");

function lecture(){var m=/^#(t\d+)(-|$)/.exec(location.hash);return m&&LECTURES.indexOf(m[1])>=0?m[1]:null}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function fmt(v){return v>=100?Math.round(v).toLocaleString("en-GB"):String(+v.toFixed(2))}

/* ---- meaning of each part ---- */
var SETS={1:"one set",2:"two sets (diploid)",3:"three sets (triploid)",4:"four sets (tetraploid)",6:"six sets (hexaploid)",8:"eight sets (octoploid)"};
function parts(expr){
  var toks=expr.match(/978 Mbp|1 pg(?: of)?(?: DNA)?(?= =)|\d+(?:[.,]\d+)? pg(?:\/1C)?|\d*[nx]|\d+(?:[.,]\d+)?|[=<>+−\-]| +|./g)||[];
  var prev="",op="";
  return toks.map(function(t){
    var e="",k;
    if(/^ +$/.test(t))return{t:t};
    if(t==="978 Mbp")e="978 million base pairs. Mbp = megabase pairs, a count of DNA letter pairs.";
    else if(/^1 pg/.test(t)&&/978/.test(expr))e="One picogram of DNA, a weight: a millionth of a millionth of a gram.";
    else if(/pg\/1C$/.test(t))e="DNA weight of one C: "+t.split(" ")[0]+" picograms in a haploid nucleus (a gamete). 1C = the C-value.";
    else if(/pg$/.test(t))e="Weight of DNA in picograms. 1 pg = 978 million base pairs.";
    else if((k=/^(\d*)([nx])$/.exec(t))){
      var c=+(k[1]||1);
      if(k[2]==="n")e=c===2?"2n: the chromosome number of a somatic (body) cell.":c===1?"n: the chromosome number of a gamete (sex cell), the haploid number.":t+": "+c+" times the gametic number n.";
      else e=c===1?"x: the monoploid number, the chromosomes in one ancestral set (no homologous pairs).":t+": "+(SETS[c]||c+" sets")+" of x chromosomes.";
    }
    else if(/^\d/.test(t)){
      if(op==="+"||op==="−"||op==="-"){
        var s=op==="+";
        e=t+" chromosome"+(t==="1"?"":"s")+(s?" extra. ":" missing. ")+(s?(t==="1"?"Trisomy: three copies of one chromosome.":"Tetrasomy: four copies of one chromosome."):(t==="1"?"Monosomy: one of a pair is missing.":"Nullisomy: a whole homologous pair is lost."));
      }
      else if(/^x/.test(expr)&&prev==="=")e="Each ancestral set has "+t+" chromosomes.";
      else if(op===">")e="More than "+t+" chromosomes.";
      else e=t+" chromosomes in total.";
    }
    else if(t==="=")e="Equals: both sides describe the same thing in a different way.";
    else if(t===">")e="Greater than.";
    else if(t==="<")e="Less than.";
    else if(t==="+")e="Plus: chromosomes gained.";
    else if(t==="−"||t==="-")e="Minus: chromosomes lost.";
    if(/^[=<>+−\-]$/.test(t))op=t;
    prev=t;
    return{t:t,e:e};
  });
}
function summary(expr){
  var m;
  if(/978/.test(expr))return"The exchange rate between weight and length of DNA: multiply picograms by 978 to get Mbp.";
  if((m=/^2n ?= ?(\d+)x ?= ?(\d+)$/.exec(expr)))return"A body cell has "+m[2]+" chromosomes, made of "+m[1]+" sets. So one set x = "+m[2]+" ÷ "+m[1]+" = "+(m[2]/m[1])+", and a gamete has n = "+m[2]+" ÷ 2 = "+(m[2]/2)+".";
  if((m=/^2n ?= ?(\d+)$/.exec(expr)))return"A body cell has "+m[1]+" chromosomes, so a gamete has n = "+(m[1]/2)+".";
  if((m=/^2n ?([+−\-]) ?(\d)$/.exec(expr))){
    var key=(m[1]==="+"?"+":"−")+m[2];
    return"Aneuploidy: the normal body-cell number "+(m[1]==="+"?"plus ":"minus ")+m[2]+". "+({"+1":"This is trisomy.","+2":"This is tetrasomy.","−1":"This is monosomy.","−2":"This is nullisomy."}[key]||"");
  }
  if((m=/^([\d.,]+) pg/.exec(expr)))return m[1]+" pg × 978 = about "+fmt(parseFloat(m[1].replace(",","."))*978)+" Mbp.";
  return"";
}
function partsHTML(expr){return parts(expr).map(function(p){return p.e?'<span class="mx-p" tabindex="0" data-e="'+esc(p.e)+'">'+esc(p.t)+'</span>':esc(p.t)}).join("")}

/* ---- mark expressions in the lesson ---- */
var SKIP=".mx,button,a,input,textarea,select,.chk,.opts,.sort,.stack,.fb,svg,script,#mxbox";
function mark(root){
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),list=[],n;
  while((n=w.nextNode())){RE.lastIndex=0;if(RE.test(n.nodeValue)&&n.parentElement&&!n.parentElement.closest(SKIP))list.push(n)}
  list.forEach(function(node){
    var s=node.nodeValue,f=document.createDocumentFragment(),last=0,m;RE.lastIndex=0;
    while((m=RE.exec(s))){
      f.appendChild(document.createTextNode(s.slice(last,m.index)));
      var el=document.createElement("span");el.className="mx";el.setAttribute("data-x",m[0]);el.innerHTML=partsHTML(m[0]);
      f.appendChild(el);last=m.index+m[0].length;
    }
    f.appendChild(document.createTextNode(s.slice(last)));
    node.parentNode.replaceChild(f,node);
  });
}

/* ---- tooltip ---- */
var tip;
function showTip(p){
  if(!tip){tip=document.createElement("div");tip.id="mxtip";tip.setAttribute("role","tooltip");document.body.appendChild(tip)}
  tip.innerHTML="<b>"+esc(p.textContent)+"</b>"+esc(p.getAttribute("data-e"));
  tip.hidden=false;
  var r=p.getBoundingClientRect(),w=Math.min(300,window.innerWidth-20);tip.style.width=w+"px";
  tip.style.left=Math.max(10,Math.min(window.innerWidth-w-10,r.left+r.width/2-w/2))+"px";
  var top=r.bottom+8;if(top+tip.offsetHeight>window.innerHeight-80)top=r.top-tip.offsetHeight-8;
  tip.style.top=top+"px";
}
function hideTip(){if(tip)tip.hidden=true}
function part(e){return e.target.closest&&e.target.closest(".mx-p")}
document.addEventListener("mouseover",function(e){var p=part(e);if(p){e.stopPropagation();showTip(p)}},true);
document.addEventListener("mouseout",function(e){if(part(e))hideTip()},true);
document.addEventListener("focusin",function(e){var p=part(e);if(p)showTip(p)});
document.addEventListener("focusout",hideTip);
document.addEventListener("click",function(e){var p=part(e);if(p){e.preventDefault();e.stopPropagation();var g=document.getElementById("glpop");if(g)g.hidden=true;showTip(p)}else hideTip()},true);
window.addEventListener("scroll",hideTip,{passive:true,capture:true});

/* ---- explainer panel ---- */
var box,fab,tab="read",found=[],sel=0,lastFocus=null;
var B={x:5,sets:2,d:0},quiz=null,score={ok:0,n:0};

function shown(el){return el.getClientRects().length>0}
function collect(){
  var seen={};
  var all=[].slice.call(document.querySelectorAll("main .mx"));
  var vis=all.filter(shown);
  return (vis.length?vis:all).map(function(e){return e.getAttribute("data-x")}).filter(function(x){if(seen[x])return false;return seen[x]=true});
}
function open(){
  lastFocus=document.activeElement;found=collect();sel=0;hideTip();
  if(!box){
    box=document.createElement("div");box.id="mxbox";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","Math explainer");
    document.body.appendChild(box);
    box.addEventListener("click",onClick);box.addEventListener("input",onInput);
  }
  box.hidden=false;draw();box.querySelector(".mx-x").focus();
}
function close(){if(box)box.hidden=true;hideTip();if(lastFocus&&lastFocus.focus)lastFocus.focus()}
document.addEventListener("keydown",function(e){if(e.key==="Escape"){hideTip();if(box&&!box.hidden)close()}});

var TABS=[["read","Read it"],["build","Chromosome builder"],["dna","DNA amount"],["quiz","Practise"]];
function draw(){
  box.innerHTML='<div class="mx-in"><div class="mx-top"><b>Math explainer</b><button type="button" class="ghost mx-x" aria-label="Close">✕</button></div>'+
    '<div class="mx-tabs">'+TABS.map(function(t){return'<button type="button" data-tab="'+t[0]+'" aria-pressed="'+(t[0]===tab)+'">'+t[1]+'</button>'}).join("")+'</div><div class="mx-body"></div></div>';
  body();
}
function body(){
  var h=box.querySelector(".mx-body");
  if(tab==="read"){
    if(!found.length){h.innerHTML="<p>No equations on this screen. Try the builder or the practice.</p>";return}
    var x=found[sel],ps=parts(x).filter(function(p){return p.e});
    h.innerHTML='<div class="mx-chips">'+found.map(function(f,i){return'<button type="button" data-sel="'+i+'" aria-pressed="'+(i===sel)+'">'+esc(f)+'</button>'}).join("")+'</div>'+
      '<div class="mx-big">'+partsHTML(x)+'</div>'+(summary(x)?'<p class="mx-sum">'+esc(summary(x))+'</p>':'')+
      '<dl>'+ps.map(function(p){return'<dt>'+esc(p.t)+'</dt><dd>'+esc(p.e)+'</dd>'}).join("")+'</dl>';
  }else if(tab==="build"){
    h.innerHTML='<p>Change the numbers and watch the formula and the cell change.</p>'+
      '<label>x, chromosomes in one set: <output id="mx-ox"></output><input type="range" id="mx-x" min="2" max="8" value="'+B.x+'"></label>'+
      '<label>Number of sets in a body cell: <output id="mx-os"></output><input type="range" id="mx-s" min="2" max="6" step="2" value="'+B.sets+'"></label>'+
      '<div class="mx-chips">'+[[-2,"Nullisomy"],[-1,"Monosomy"],[0,"Normal"],[1,"Trisomy"],[2,"Tetrasomy"]].map(function(d){return'<button type="button" data-d="'+d[0]+'" aria-pressed="'+(B.d===d[0])+'">'+d[1]+'</button>'}).join("")+'</div><div id="mx-out"></div>';
    cell();
  }else if(tab==="dna"){
    h.innerHTML='<div class="mx-big">'+partsHTML("1 pg DNA = 978 Mbp")+'</div>'+
      '<label>Weight in picograms (pg)<input type="number" id="mx-pg" min="0" step="any" value="3.5"></label><div id="mx-conv" class="mx-sum"></div>'+
      '<p>Examples from the slides:</p><div class="mx-chips">'+[["E. coli",0.0046],["Genlisea aurea (1C)",0.065],["Mouse",3.4],["Human",3.5],["Fritillaria assyriaca",127.4],["Paris japonica (1C)",152.23]].map(function(s){return'<button type="button" data-pg="'+s[1]+'">'+s[0]+': '+s[1]+' pg</button>'}).join("")+'</div>'+
      '<p>C-value = DNA in a haploid nucleus (a gamete), half the amount in a diploid body cell. A bigger genome does not mean a more complex organism: that is the C-value paradox.</p>';
    conv();
  }else{if(!quiz)next();drawQuiz()}
}
function cell(){
  var total=B.x*B.sets+B.d,changed=B.sets+B.d;
  box.querySelector("#mx-ox").textContent=B.x;box.querySelector("#mx-os").textContent=B.sets;
  var rows="";
  for(var c=0;c<B.x;c++){
    var k=c===0?changed:B.sets,r="";
    for(var i=0;i<k;i++)r+='<i style="height:'+(46-c*3)+'px"'+(c===0&&i>=B.sets?' class="extra"':'')+'></i>';
    if(c===0&&B.d<0)for(var j=0;j<-B.d;j++)r+='<i class="gone" style="height:46px"></i>';
    rows+='<span class="mx-grp">'+r+'</span>';
  }
  var f=B.d===0?"2n = "+B.sets+"x = "+total:"2n "+(B.d>0?"+ ":"− ")+Math.abs(B.d);
  var say=B.d===0
    ?"Body cell: "+B.sets+" sets × "+B.x+" = "+total+" chromosomes. Gamete: n = "+(total/2)+". "+(B.sets===2?"Diploid, so n and x are the same ("+B.x+").":"Polyploid, so n ("+(total/2)+") is not the same as x ("+B.x+").")
    :"One chromosome type has "+changed+" cop"+(changed===1?"y":"ies")+" instead of "+B.sets+". Body cell: "+(B.x*B.sets)+(B.d>0?" + ":" − ")+Math.abs(B.d)+" = "+total+" chromosomes.";
  box.querySelector("#mx-out").innerHTML='<div class="mx-big">'+partsHTML(f)+'</div><div class="mx-cell" aria-hidden="true">'+rows+'</div><p class="mx-sum">'+say+'</p><p class="mx-note">Each box is one chromosome type; the bars inside are its homologous copies.</p>';
}
function conv(){
  var v=parseFloat(box.querySelector("#mx-pg").value);
  box.querySelector("#mx-conv").textContent=v>=0?v+" pg × 978 = "+fmt(v*978)+" Mbp":"Type a weight.";
}
function rnd(a){return a[Math.floor(Math.random()*a.length)]}
function next(){
  var x=rnd([5,6,7,8,9,10,11,12]),s=rnd([4,6]),n=s*x,k=Math.floor(Math.random()*6),d=rnd([[-2,"nullisomic"],[-1,"monosomic"],[1,"trisomic"],[2,"tetrasomic"]]),pg=2+Math.floor(Math.random()*6);
  quiz=[
    {q:"A plant has 2n = "+s+"x = "+n+". What is x?",a:x,why:"x = "+n+" ÷ "+s+" sets = "+x},
    {q:"A plant has 2n = "+s+"x = "+n+". How many chromosomes are in a gamete (n)?",a:n/2,why:"n = half of 2n = "+n+" ÷ 2 = "+(n/2)},
    {q:"x = "+x+" and the plant has "+s+" sets. What number completes 2n = "+s+"x = ?",a:n,why:s+" × "+x+" = "+n},
    {q:"A diploid has 2n = "+(2*x)+". How many chromosomes does a "+d[1]+" body cell have?",a:2*x+d[0],why:(2*x)+(d[0]>0?" + ":" − ")+Math.abs(d[0])+" = "+(2*x+d[0])},
    {q:"Gametes have n = "+x+". What is 2n?",a:2*x,why:"2n = 2 × "+x+" = "+(2*x)},
    {q:"How many Mbp is "+pg+" pg of DNA?",a:pg*978,why:pg+" × 978 = "+pg*978}
  ][k];
  quiz.done=false;quiz.msg="";quiz.val="";
}
function drawQuiz(){
  var h=box.querySelector(".mx-body");
  h.innerHTML='<p class="mx-q">'+esc(quiz.q)+'</p><label>Your answer<input type="number" id="mx-ans" inputmode="numeric" value="'+esc(quiz.val)+'"'+(quiz.done?" disabled":"")+'></label>'+
    '<div class="mx-chips"><button type="button" data-check>Check</button><button type="button" data-next>Next question</button></div><p class="mx-sum" aria-live="polite">'+esc(quiz.msg)+'</p><p class="mx-note">Score: '+score.ok+" / "+score.n+'</p>';
  var i=h.querySelector("#mx-ans");
  i.onkeydown=function(e){if(e.key==="Enter")check()};
  if(!quiz.done)i.focus();
}
function check(){
  var v=box.querySelector("#mx-ans").value;
  if(quiz.done||v==="")return;
  var ok=+v===quiz.a;quiz.done=true;quiz.val=v;score.n++;if(ok)score.ok++;
  quiz.msg=(ok?"✓ Correct. ":"✗ Not quite. ")+quiz.why;drawQuiz();
}
function onClick(e){
  if(e.target===box||e.target.closest(".mx-x")){close();return}
  var b=e.target.closest("button");if(!b)return;
  if(b.dataset.tab){tab=b.dataset.tab;draw()}
  else if(b.dataset.sel!==undefined){sel=+b.dataset.sel;body()}
  else if(b.dataset.d!==undefined){B.d=+b.dataset.d;body()}
  else if(b.dataset.pg!==undefined){box.querySelector("#mx-pg").value=b.dataset.pg;conv()}
  else if(b.hasAttribute("data-check"))check();
  else if(b.hasAttribute("data-next")){next();drawQuiz()}
}
function onInput(e){
  if(e.target.id==="mx-x"){B.x=+e.target.value;cell()}
  else if(e.target.id==="mx-s"){B.sets=+e.target.value;cell()}
  else if(e.target.id==="mx-pg")conv();
}

/* ---- styles ---- */
var css=document.createElement("style");
css.textContent=
".mx{white-space:nowrap;background:var(--acc-soft);border-radius:5px;padding:0 3px}"+
".mx-p{border-bottom:1.5px dotted var(--acc);cursor:help}.mx-p:hover,.mx-p:focus{background:var(--acc);color:var(--acc-ink);outline:0}"+
"#mxtip{position:fixed;z-index:80;background:var(--card);color:var(--ink);border:1px solid var(--acc);border-radius:10px;padding:8px 11px;font-size:.9rem;font-weight:400;line-height:1.4;box-shadow:0 6px 20px rgba(0,0,0,.25);pointer-events:none;white-space:normal}#mxtip b{display:block;color:var(--acc)}#mxtip[hidden],#mxbox[hidden],#mxfab[hidden]{display:none}"+
"#mxfab{position:fixed;left:14px;bottom:14px;z-index:20;border:1px solid var(--acc);border-radius:99px;padding:10px 16px;font:inherit;font-weight:700;background:var(--card);color:var(--acc);box-shadow:0 4px 14px rgba(0,0,0,.2);cursor:pointer}"+
"body.ftimer-on #mxfab{margin-bottom:var(--fbh,84px)}"+
"@media (max-width:1099px){body:has(#lessonnav:not([hidden])) #mxfab{bottom:86px}body.slides-on #mxfab{bottom:calc(50vh + 14px)}body.slides-tall #mxfab{bottom:calc(88vh + 14px)}}"+
"#mxbox{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:16px}"+
".mx-in{background:var(--card);color:var(--ink);border-radius:16px;width:min(600px,100%);max-height:100%;overflow:auto;padding:16px}"+
".mx-top{display:flex;justify-content:space-between;align-items:center;font-size:1.15rem}"+
".mx-tabs,.mx-chips{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}"+
"#mxbox .mx-tabs button,#mxbox .mx-chips button{font:inherit;font-size:.9rem;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:99px;padding:5px 12px;cursor:pointer}"+
"#mxbox .mx-tabs button[aria-pressed=true],#mxbox .mx-chips button[aria-pressed=true]{background:var(--acc);color:var(--acc-ink);border-color:var(--acc)}"+
".mx-big{font-size:1.6rem;font-weight:700;text-align:center;margin:14px 0;line-height:1.7}.mx-sum{background:var(--soft);border-radius:10px;padding:10px 12px}.mx-sum:empty{display:none}.mx-q{font-size:1.1rem;font-weight:700}.mx-note{color:var(--mute);font-size:.85rem}"+
".mx-body dl{margin:0}.mx-body dt{font-weight:700;color:var(--acc)}.mx-body dd{margin:0 0 8px}"+
".mx-body label{display:block;margin:10px 0}.mx-body input{display:block;width:100%;font:inherit;margin-top:4px;box-sizing:border-box}.mx-body input[type=number]{padding:8px 10px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink)}"+
".mx-cell{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.mx-grp{display:flex;gap:4px;align-items:flex-end;border:1px solid var(--line);border-radius:10px;padding:6px;min-width:12px;min-height:50px}.mx-grp i{width:9px;border-radius:99px;background:var(--acc)}.mx-grp i.extra{background:var(--ok)}.mx-grp i.gone{background:none;border:1.5px dashed var(--mute)}";
document.head.appendChild(css);

/* ---- keep the lesson marked up as screens change ---- */
var mo,timer;
function scan(){
  var main=document.querySelector("main");if(!main)return;
  mo.disconnect();
  var on=!!lecture();
  if(on)["steps","v-start","sheet"].forEach(function(id){var r=document.getElementById(id);if(r)mark(r)});
  if(!fab){fab=document.createElement("button");fab.id="mxfab";fab.type="button";fab.textContent="Math explainer";fab.onclick=open;document.body.appendChild(fab)}
  fab.hidden=!(on&&[].some.call(main.querySelectorAll(".mx"),shown));
  mo.observe(main,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
}
function later(){clearTimeout(timer);timer=setTimeout(scan,60)}
function start(){if(!document.querySelector("main"))return;mo=new MutationObserver(later);window.addEventListener("hashchange",function(){if(box&&!box.hidden)close();later()});scan()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
