/* Lokale Quintenzirkel-Begleitspuren. Nur IndexedDB auf diesem Gerät, kein Upload. */
(function(w){
  "use strict";
  var DB="rosary-qz-begleitung", STORE="tracks", VER=1;
  function open(){
    return new Promise(function(ok,err){
      if(!w.indexedDB){err(new Error("IndexedDB fehlt"));return;}
      var r=w.indexedDB.open(DB,VER);
      r.onupgradeneeded=function(){
        var db=r.result;
        if(!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE,{keyPath:"id"});
      };
      r.onsuccess=function(){ok(r.result);};
      r.onerror=function(){err(r.error||new Error("IndexedDB"));};
    });
  }
  function done(db,req,map){
    return new Promise(function(ok,err){
      req.onsuccess=function(){var v=req.result;db.close();ok(map?map(v):v);};
      req.onerror=function(){db.close();err(req.error||new Error("IndexedDB"));};
    });
  }
  w.QzBegleitung={
    list:function(){
      return open().then(function(db){
        return done(db,db.transaction(STORE,"readonly").objectStore(STORE).getAll(),function(rows){
          return (rows||[]).map(function(r){return {id:r.id,name:r.name,created:r.created,seconds:r.seconds,peakDb:r.peakDb};})
            .sort(function(a,b){return (b.created||0)-(a.created||0);});
        });
      });
    },
    get:function(id){
      return open().then(function(db){
        return done(db,db.transaction(STORE,"readonly").objectStore(STORE).get(id));
      });
    },
    put:function(rec){
      return open().then(function(db){
        return done(db,db.transaction(STORE,"readwrite").objectStore(STORE).put(rec),function(){return rec.id;});
      });
    }
  };
})(window);
