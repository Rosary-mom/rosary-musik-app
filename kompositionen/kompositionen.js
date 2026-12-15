(function(){"use strict";
var $=function(id){return document.getElementById(id);};
var list=$("ko-list");

function deDate(iso){
  var p=String(iso||"").split("-");
  if(p.length!==3)return iso||"";
  return p[2]+"."+p[1]+"."+p[0];
}
function secondsOf(t){
  if(typeof t.seconds==="number"&&t.seconds>=0)return t.seconds;
  var m=/^(\d+):(\d{2})$/.exec(t.duration||"");
  return m?(+m[1]*60+ +m[2]):0;
}
function fileName(file){
  var parts=String(file||"").split("/");
  return parts[parts.length-1]||"komposition.mp3";
}
function el(tag,cls,text){
  var n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text!=null)n.textContent=text;
  return n;
}

function useAsBacking(track,btn,status){
  if(!window.QzBegleitung){
    status.textContent="Der lokale Speicher fehlt in diesem Browser.";
    return;
  }
  btn.disabled=true;
  status.textContent="Die Spur wird nur auf diesem Gerät gespeichert …";
  fetch(track.file).then(function(r){
    if(!r.ok)throw new Error("HTTP "+r.status);
    return r.arrayBuffer();
  }).then(function(buf){
    var id="komp-"+track.id;
    var name=track.title+" · "+track.version+(track.favorite?" · Favorit":"");
    return QzBegleitung.put({
      id:id,
      name:name,
      created:Date.now(),
      seconds:secondsOf(track),
      wav:buf
    }).then(function(){return id;});
  }).then(function(id){
    status.textContent="Gespeichert. Weiter zur Aufnahme …";
    location.href="../stimme/?spur="+encodeURIComponent(id);
  }).catch(function(e){
    btn.disabled=false;
    status.textContent="Das hat nicht geklappt: "+(e&&e.message?e.message:e);
  });
}

function render(data){
  var tracks=(data&&data.tracks)||[];
  var license=(data&&data.license)||"";
  list.textContent="";
  if(!tracks.length){
    list.appendChild(el("p","ko-lead","Noch keine Kompositionen."));
    return;
  }
  tracks.forEach(function(t){
    var card=el("article","ko-card"+(t.favorite?" ko-favcard":""));
    card.appendChild(el("h2","",t.title||"Ohne Titel"));
    var meta=el("p","ko-meta","Fassung "+(t.version||"—")+" · "+(t.duration||"—")+" · "+deDate(t.date));
    if(t.favorite)meta.appendChild(el("span","ko-fav","Favorit"));
    card.appendChild(meta);
    if(t.note)card.appendChild(el("p","ko-note",t.note));
    card.appendChild(el("p","ko-lic",t.license||license));
    var audio=document.createElement("audio");
    audio.controls=true;
    audio.preload="metadata";
    audio.src=t.file;
    audio.setAttribute("aria-label",(t.title||"Komposition")+", Fassung "+(t.version||""));
    card.appendChild(audio);
    var actions=el("div","ko-actions");
    var dl=el("a","ko-dl","Herunterladen");
    dl.href=t.file;
    dl.setAttribute("download",fileName(t.file));
    actions.appendChild(dl);
    var btn=document.createElement("button");
    btn.type="button";
    btn.textContent="Als Begleitspur verwenden";
    var status=el("p","ko-status");
    status.setAttribute("role","status");
    btn.addEventListener("click",function(){useAsBacking(t,btn,status);});
    actions.appendChild(btn);
    card.appendChild(actions);
    card.appendChild(status);
    list.appendChild(card);
  });
}

fetch("kompositionen.json").then(function(r){
  if(!r.ok)throw new Error("HTTP "+r.status);
  return r.json();
}).then(render).catch(function(){
  list.textContent="";
  list.appendChild(el("p","ko-lead","Die Liste konnte nicht geladen werden."));
});
})();
