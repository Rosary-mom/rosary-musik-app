(function(){"use strict";
var $=function(id){return document.getElementById(id);};

var GIFS=[
  {file:"freude.gif",title:"Knolla · Freude",alt:"Animiertes GIF: Knolla singt fröhlich mit goldenem Mikrofon und schwebenden Noten"},
  {file:"jubel.gif",title:"Knolla · Jubel",alt:"Animiertes GIF: Knolla springt vor Jubel"},
  {file:"staunen.gif",title:"Knolla · Staunen",alt:"Animiertes GIF: Knolla staunt mit großen Augen"},
  {file:"trauer.gif",title:"Knolla · Trauer",alt:"Animiertes GIF: Knolla trauert"},
  {file:"zorn.gif",title:"Knolla · Zorn",alt:"Animiertes GIF: Knolla schimpft mit roten Backen"},
  {file:"muedigkeit.gif",title:"Knolla · Müdigkeit",alt:"Animiertes GIF: Knolla gähnt müde"},
  {file:"angst.gif",title:"Knolla · Angst",alt:"Animiertes GIF: Knolla zittert ängstlich"},
  {file:"pommes-chor.gif",title:"Pommes-Chor",alt:"Animiertes GIF: Der Pommes-Chor singt in einer bordeaux-goldenen Tüte"},
  {file:"chips-rhythmus.gif",title:"Chips-Rhythmusgruppe",alt:"Animiertes GIF: Die Chips-Rhythmusgruppe an Trommel und Becken"}
];

function el(tag,cls,text){
  var n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text!=null)n.textContent=text;
  return n;
}

function speedText(v){
  var n=Number(v);
  if(!isFinite(n))return String(v||"—");
  return n.toFixed(2).replace(".",",")+"×";
}

function pauseOthers(current){
  var nodes=document.querySelectorAll("#kc audio");
  for(var i=0;i<nodes.length;i++){
    if(nodes[i]!==current&&!nodes[i].paused)nodes[i].pause();
  }
}

function bindPlayers(root){
  var nodes=(root||document).querySelectorAll("#kc audio");
  for(var i=0;i<nodes.length;i++){
    nodes[i].addEventListener("play",function(){pauseOthers(this);});
  }
}

function voiceBlock(kind,voiceId,file,label){
  var box=el("div","kc-voice");
  box.appendChild(el("p","",kind+" · Stimme "+voiceId));
  var audio=document.createElement("audio");
  audio.controls=true;
  audio.preload="none";
  audio.src=file;
  audio.setAttribute("aria-label",label);
  box.appendChild(audio);
  var dl=el("a","kc-dl","Herunterladen");
  dl.href=file;
  dl.setAttribute("download",file.split("/").pop());
  box.appendChild(dl);
  return box;
}

function renderFamilies(plan){
  var host=$("kc-families");
  host.textContent="";
  (plan||[]).forEach(function(f){
    var card=el("article","kc-card");
    card.appendChild(el("h3","",f.fam||f.slug||"Familie"));
    if(f.satz)card.appendChild(el("p","kc-satz","„"+f.satz+"“"));
    card.appendChild(el("p","kc-meta","Tempo "+speedText(f.speed)));
    var wFile="audio/"+f.slug+"_w.mp3";
    var mFile="audio/"+f.slug+"_m.mp3";
    card.appendChild(voiceBlock("♀ weiblich",f.w,wFile,(f.fam||"")+" weiblich, Stimme "+f.w));
    card.appendChild(voiceBlock("♂ männlich",f.m,mFile,(f.fam||"")+" männlich, Stimme "+f.m));
    host.appendChild(card);
  });
  bindPlayers(host);
}

function renderGifs(){
  var host=$("kc-gifs");
  host.textContent="";
  GIFS.forEach(function(g){
    var fig=el("figure","kc-gif");
    var img=document.createElement("img");
    img.src="gifs/"+g.file;
    img.alt=g.alt;
    img.width=400;
    img.height=400;
    img.loading="lazy";
    fig.appendChild(img);
    fig.appendChild(el("figcaption","",g.title));
    var dl=el("a","kc-dl","Herunterladen");
    dl.href="gifs/"+g.file;
    dl.setAttribute("download",g.file);
    fig.appendChild(dl);
    host.appendChild(fig);
  });
}

function fillFamilySelect(familien){
  var sel=$("kc-fam");
  sel.textContent="";
  var all=document.createElement("option");
  all.value="";
  all.textContent="Alle 24 Familien";
  sel.appendChild(all);
  (familien||[]).forEach(function(f){
    var o=document.createElement("option");
    o.value=f.familie;
    o.textContent=f.familie+(f.anzahl?" ("+f.anzahl+")":"");
    sel.appendChild(o);
  });
}

function matches(e,q,fam){
  if(fam&&e.familie!==fam)return false;
  if(!q)return true;
  var hay=[e.emotion,e.familie,e.weiblich,e.maennlich,String(e.id),String(e.speed)].join(" ").toLowerCase();
  return hay.indexOf(q)!==-1;
}

function renderEmotions(list){
  var tb=$("kc-table").tBodies[0];
  tb.textContent="";
  list.forEach(function(e){
    var tr=document.createElement("tr");
    [String(e.id),e.emotion,e.familie,"♀ "+e.weiblich,"♂ "+e.maennlich,speedText(e.speed)].forEach(function(cell){
      tr.appendChild(el("td","",cell));
    });
    tb.appendChild(tr);
  });
  $("kc-count").textContent=list.length===1?"1 Emotion":list.length+" Emotionen";
}

function bindSearch(data){
  var emotionen=data.emotionen||[];
  function apply(){
    var q=($("kc-q").value||"").trim().toLowerCase();
    var fam=$("kc-fam").value||"";
    renderEmotions(emotionen.filter(function(e){return matches(e,q,fam);}));
  }
  $("kc-q").addEventListener("input",apply);
  $("kc-fam").addEventListener("change",apply);
  apply();
}

renderGifs();
bindPlayers(document);

Promise.all([
  fetch("plan.json").then(function(r){if(!r.ok)throw new Error("plan");return r.json();}),
  fetch("emo-landkarte.json").then(function(r){if(!r.ok)throw new Error("landkarte");return r.json();})
]).then(function(pair){
  renderFamilies(pair[0]);
  var data=pair[1]||{};
  if(data.quelle_hinweis)$("kc-quelle").textContent=data.quelle_hinweis;
  fillFamilySelect(data.familien);
  bindSearch(data);
}).catch(function(){
  $("kc-families").textContent="";
  $("kc-families").appendChild(el("p","kc-lead","Die Hörproben konnten nicht geladen werden."));
  $("kc-count").textContent="Die Landkarte konnte nicht geladen werden.";
});
})();
