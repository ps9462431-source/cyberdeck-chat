const $ = id => document.getElementById(id);
const DB_NAME = "cyberdeck-chat-db", STORE = "assets";
let db, messages = [], nextPerson = 1, profileImages = {1:null,2:null}, wallpaperUrl = null, toastTimer;
const defaults = {name1:"You",name2:"Other person",theme:"dark",shade:55};

function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,1);req.onupgradeneeded=()=>{const d=req.result;if(!d.objectStoreNames.contains(STORE))d.createObjectStore(STORE)};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
function assetGet(key){return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,"readonly"),r=tx.objectStore(STORE).get(key);r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error)})}
function assetPut(key,value){return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).put(value,key);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}
function assetDelete(key){return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).delete(key);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}
function getSettings(){try{return {...defaults,...JSON.parse(localStorage.getItem("cd-settings")||"{}")}}catch{return {...defaults}}}
let settings=getSettings();
function saveSettings(){localStorage.setItem("cd-settings",JSON.stringify(settings))}
function nameOf(n){return n===1?settings.name1:settings.name2}
function initials(s){return (s||"?").trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase()}
function showToast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2200)}
function setTheme(theme){settings.theme=theme;document.body.dataset.theme=theme;document.querySelectorAll("[data-theme-choice]").forEach(b=>b.classList.toggle("active",b.dataset.themeChoice===theme));saveSettings()}
function updateNames(){ $("railName1").textContent=settings.name1;$("railName2").textContent=settings.name2;$("turnName").textContent=nameOf(nextPerson);$("turnHint").textContent=`It's ${nameOf(nextPerson)}'s turn to write`;$("composeAs").textContent=`SENDING AS ${nameOf(nextPerson).toUpperCase()}`;$("nameOne").value=settings.name1;$("nameTwo").value=settings.name2;$("turnOneBtn").classList.toggle("active",nextPerson===1);$("turnTwoBtn").classList.toggle("active",nextPerson===2);$("avatar1").textContent=initials(settings.name1);$("avatar2").textContent=initials(settings.name2)}
function setAvatar(el,url,fallback){el.style.backgroundImage=url?`url("${url}")`:"";if(url)el.textContent="";else el.textContent=fallback}
function renderMessages(){const box=$("messages");box.innerHTML="";if(!messages.length){box.innerHTML='<div class="empty-state" id="emptyState"><div class="empty-orbit">✳</div><h2>Your space. Your story.</h2><p>Start the conversation by sending the first message.</p></div>'}else{for(const m of messages){const mine=m.person===1;const wrap=document.createElement("div");wrap.className=`message ${mine?"mine":"theirs"}`;const av=document.createElement("div");av.className="msg-avatar";const url=profileImages[m.person];if(url)av.style.backgroundImage=`url("${url}")`;else av.textContent=initials(nameOf(m.person));const content=document.createElement("div");content.className="msg-content";const nm=document.createElement("div");nm.className="msg-name";nm.textContent=nameOf(m.person).toUpperCase();const bubble=document.createElement("div");bubble.className="bubble";bubble.textContent=m.text;const time=document.createElement("div");time.className="msg-time";time.textContent=new Date(m.time).toLocaleString([], {hour:"2-digit",minute:"2-digit"});content.append(nm,bubble,time);wrap.append(av,content);box.append(wrap)}}$("messageCount").textContent=`${messages.length} MESSAGE${messages.length===1?"":"S"}`;box.scrollTop=box.scrollHeight;updateNames()}
async function saveMessages(){await assetPut("messages",messages)}
function addMessage(text){const clean=text.trim();if(!clean)return;messages.push({person:nextPerson,text:clean,time:Date.now()});nextPerson=nextPerson===1?2:1;saveMessages();renderMessages();$("messageInput").value="";$("messageInput").focus()}
function openDrawer(){$("settingsDrawer").setAttribute("aria-hidden","false");document.body.classList.add("drawer-open")}
function closeDrawer(){$("settingsDrawer").setAttribute("aria-hidden","true");document.body.classList.remove("drawer-open")}
async function fileAsData(file){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)})}
async function loadAssets(){wallpaperUrl=await assetGet("wallpaper");if(wallpaperUrl){document.body.style.setProperty("--wallpaper",`url("${wallpaperUrl}")`);$("wallpaperStatus").textContent="Custom photo saved"}document.body.style.setProperty("--shade",settings.shade/100);$("dimSlider").value=settings.shade;$("dimValue").textContent=settings.shade+"%";for(const n of [1,2]){profileImages[n]=await assetGet("profile"+n);setAvatar($("avatar"+n),profileImages[n],initials(nameOf(n))) }}
async function init(){try{db=await openDB();messages=await assetGet("messages")||[];nextPerson=Number(localStorage.getItem("cd-next-person")||1);await loadAssets()}catch(e){console.error(e);showToast("Local storage unavailable in this browser.")}setTheme(settings.theme);updateNames();renderMessages()}
$("messageForm").addEventListener("submit",e=>{e.preventDefault();addMessage($("messageInput").value);localStorage.setItem("cd-next-person",nextPerson)});
$("messageInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("messageForm").requestSubmit()}});
$("messageInput").addEventListener("input",e=>{e.target.style.height="auto";e.target.style.height=Math.min(e.target.scrollHeight,130)+"px"});
$("openSettings").onclick=openDrawer;$("closeSettings").onclick=closeDrawer;$("scrim").onclick=closeDrawer;
document.querySelectorAll("[data-theme-choice]").forEach(b=>b.onclick=()=>setTheme(b.dataset.themeChoice));
$("dimSlider").oninput=e=>{settings.shade=Number(e.target.value);document.body.style.setProperty("--shade",settings.shade/100);$("dimValue").textContent=settings.shade+"%";saveSettings()};
$("nameOne").oninput=e=>{settings.name1=e.target.value||"Person 01";saveSettings();updateNames();renderMessages()};
$("nameTwo").oninput=e=>{settings.name2=e.target.value||"Person 02";saveSettings();updateNames();renderMessages()};
$("turnOneBtn").onclick=()=>{nextPerson=1;localStorage.setItem("cd-next-person",1);updateNames()};
$("turnTwoBtn").onclick=()=>{nextPerson=2;localStorage.setItem("cd-next-person",2);updateNames()};
$("wallpaperInput").onchange=async e=>{const f=e.target.files[0];if(!f)return;const data=await fileAsData(f);await assetPut("wallpaper",data);wallpaperUrl=data;document.body.style.setProperty("--wallpaper",`url("${data}")`);$("wallpaperStatus").textContent=f.name;showToast("Background saved on this device")};
$("removeWallpaper").onclick=async()=>{await assetDelete("wallpaper");wallpaperUrl=null;document.body.style.setProperty("--wallpaper","none");$("wallpaperStatus").textContent="Default background";$("wallpaperInput").value="";showToast("Background removed")};
for(const n of [1,2]){$("photo"+(n===1?"One":"Two")).onchange=async e=>{const f=e.target.files[0];if(!f)return;profileImages[n]=await fileAsData(f);await assetPut("profile"+n,profileImages[n]);setAvatar($("avatar"+n),profileImages[n],initials(nameOf(n)));renderMessages();showToast("Profile photo saved")}}
$("clearChat").onclick=async()=>{if(confirm("Delete every message from this device?")){messages=[];await saveMessages();renderMessages();showToast("Conversation cleared")}};
$("exportBtn").onclick=()=>{const data=messages.map(m=>`[${new Date(m.time).toLocaleString()}] ${nameOf(m.person)}: ${m.text}`).join("\n");const blob=new Blob([data||"No messages yet."],{type:"text/plain"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="cyberdeck-conversation.txt";a.click();URL.revokeObjectURL(a.href)};
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(console.error))}
init();
