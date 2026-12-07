(() => {
"use strict";
const cfg=window.MILA_SUPABASE_CONFIG||{};
const client=window.supabase.createClient(cfg.url,cfg.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const $=id=>document.getElementById(id);
const loginPanel=$("login-panel"),workspace=$("workspace"),loginForm=$("login-form");
const loginMessage=$("login-message"),mediaMessage=$("media-message"),ideasNode=$("ideas");
const bucket=cfg.privateBucket||"mila-private-vault";
const ideas=[
{n:1,title:"Kleine Morgenroutine",format:"Instagram-Reel",problem:"Der Morgen startet oft hektisch und ohne klare Struktur.",value:"Eine einfache Routine zeigen, die den Start in den Tag erleichtert."},
{n:2,title:"Homeoffice: So organisiere ich meinen Alltag",format:"Blogartikel",problem:"Arbeit und Freizeit verschwimmen im Homeoffice.",value:"Praktische Tipps für Tagesplanung und klare Pausen."},
{n:3,title:"Schnelle Rezepte für Tage ohne Kochlust",format:"Instagram-Karussell",problem:"Wenig Zeit und keine Idee, was es zu essen geben soll.",value:"Einfache Rezeptideen, die ohne großen Aufwand gelingen."},
{n:4,title:"Warum nicht jeder Tag produktiv sein muss",format:"Instagram-Reel",problem:"Der Druck, jeden Tag möglichst viel schaffen zu müssen.",value:"Eine ehrliche Perspektive darauf, warum Pausen dazugehören."},
{n:5,title:"Kleine Alltagshelfer, die Zeit sparen",format:"Newsletter",problem:"Viele kleine Aufgaben machen den Alltag unnötig kompliziert.",value:"Nützliche Apps und Helfer vorstellen und ehrlich einordnen."}
];
function showLogin(msg="Bitte melde dich mit deinem Admin-Konto an."){loginPanel.classList.remove("hidden");workspace.classList.add("hidden");$("login-message").textContent=msg;}
function showWorkspace(){loginPanel.classList.add("hidden");workspace.classList.remove("hidden");}
async function loadMedia(){
ideasNode.replaceChildren();mediaMessage.textContent="Lade private Dateien …";
const {data,error}=await client.from("ipl_task2_media").select("id,idea_number,title,storage_path,original_name,content_type,file_size,created_at").order("created_at",{ascending:false});
if(error){mediaMessage.textContent="Dateien konnten nicht geladen werden: "+error.message;return;}
const grouped=new Map(ideas.map(i=>[i.n,[]]));
(data||[]).forEach(item=>grouped.get(item.idea_number)?.push(item));
for(const idea of ideas){
 const section=document.createElement("section");section.className="idea";
 const h=document.createElement("h2");h.textContent=idea.n+". "+idea.title;
 const format=document.createElement("p");format.className="muted";format.textContent=idea.format+" · "+idea.problem;
 const value=document.createElement("p");value.textContent=idea.value;
 const grid=document.createElement("div");grid.className="media-grid";
 const items=grouped.get(idea.n)||[];
 if(!items.length){const empty=document.createElement("p");empty.className="empty";empty.textContent="Noch keine Beispielmaterialien hochgeladen.";grid.append(empty);}
 for(const item of items){
  const card=document.createElement("article");card.className="media";
  const {data:signed,error:signedError}=await client.storage.from(bucket).createSignedUrl(item.storage_path,3600);
  if(!signedError&&signed?.signedUrl){
   const media=item.content_type.startsWith("video/")?document.createElement("video"):document.createElement("img");
   media.src=signed.signedUrl;
   if(media.tagName==="VIDEO"){media.controls=true;media.preload="metadata";media.playsInline=true;}
   else{media.alt=item.title||item.original_name;media.loading="lazy";}
   card.append(media);
  }else{const unavailable=document.createElement("p");unavailable.className="empty";unavailable.textContent="Vorschau konnte nicht geladen werden.";card.append(unavailable);}
  const title=document.createElement("strong");title.textContent=item.title||item.original_name;
  const meta=document.createElement("small");meta.textContent=item.original_name+" · "+(item.file_size/1024/1024).toFixed(1)+" MB";
  const remove=document.createElement("button");remove.className="quiet";remove.textContent="Löschen";
  remove.addEventListener("click",async()=>{if(!confirm("Diese Datei endgültig löschen?"))return;remove.disabled=true;const {error:delError}=await client.storage.from(bucket).remove([item.storage_path]);if(!delError){const {error:rowError}=await client.from("ipl_task2_media").delete().eq("id",item.id);if(!rowError){await loadMedia();return;}mediaMessage.textContent="Datei entfernt, Zuordnung konnte nicht gelöscht werden: "+rowError.message;}else mediaMessage.textContent="Löschen fehlgeschlagen: "+delError.message;remove.disabled=false;});
  card.append(title,meta,remove);grid.append(card);
 }
 section.append(h,format,value,grid);ideasNode.append(section);
}
mediaMessage.textContent=(data||[]).length+" private Datei(en) geladen.";
}
let checkedToken=null;
async function authorize(session){
 if(!session){checkedToken=null;showLogin();return;}
 if(session.access_token===checkedToken)return;
 checkedToken=session.access_token;
 const {data:isAdmin,error}=await client.rpc("is_portfolio_admin");
 if(error||isAdmin!==true){checkedToken=null;await client.auth.signOut();showLogin("Kein Zugriff. Dieses Konto ist nicht als Administrator freigeschaltet.");return;}
 showWorkspace();await loadMedia();
}
client.auth.onAuthStateChange((_event,session)=>{window.setTimeout(()=>authorize(session),0);});
client.auth.getSession().then(({data,error})=>error?showLogin("Sitzung konnte nicht geprüft werden."):authorize(data.session));
loginForm.addEventListener("submit",async event=>{event.preventDefault();const button=$("login-button");button.disabled=true;loginMessage.textContent="Zugang wird geprüft …";const {data,error}=await client.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});if(error)showLogin("Anmeldung fehlgeschlagen. Bitte Zugangsdaten prüfen.");else await authorize(data.session);button.disabled=false;});
$("logout-button").addEventListener("click",async()=>{await client.auth.signOut();checkedToken=null;showLogin("Du wurdest abgemeldet.");});
})();