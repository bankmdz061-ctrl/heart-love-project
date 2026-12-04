const $=id=>document.getElementById(id);
const landing=$("landing"),topbar=$("siteTopbar"),scene=$("scene"),editor=$("editor");
function enterSite(){landing.hidden=true;topbar.hidden=false;scene.hidden=false;editor.hidden=!isOwner;$("ownerSettingsBtn").hidden=!isOwner;$("ownerLogoutBtn").hidden=!isOwner;window.scrollTo({top:0,behavior:"smooth"});}
function goHome(){landing.hidden=false;topbar.hidden=true;scene.hidden=true;editor.hidden=true;window.scrollTo({top:0,behavior:"smooth"});}
$("enterBtn").addEventListener("click",enterSite);$("homeBtn").addEventListener("click",goHome);

// Owner-only editor access. Public visitors can view the Love page but cannot open the editor.
const SUPABASE_URL="https://jielynmwejeudyiqqyoa.supabase.co";
const SUPABASE_PUBLISHABLE_KEY="sb_publishable_ibfRdZ6iunoPqjl2MtjTLQ_BCqOyaZX";
const OWNER_EMAIL="bankmdz061@gmail.com";
const OWNER_UID="ac61d863-563c-4d25-b771-ffe6b78b916c";
const supabaseClient=window.supabase?.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
let isOwner=false;
let sharedMusicPath=null;
let sharedMusicName="";
const audio=$("backgroundMusic");
const publicMusicBtn=$("publicMusicBtn");
const loginForm=$("ownerLoginForm");
$("ownerLoginBtn").addEventListener("click",()=>{loginForm.hidden=false;$("ownerLoginBtn").hidden=true;$("ownerLoginStatus").textContent="";});
$("cancelOwnerLogin").addEventListener("click",()=>{loginForm.hidden=true;$("ownerLoginBtn").hidden=false;loginForm.reset();});
function setOwnerAccess(user){isOwner=!!user&&user.id===OWNER_UID&&user.email?.toLowerCase()===OWNER_EMAIL.toLowerCase();$("ownerSettingsBtn").hidden=!isOwner;$("ownerLogoutBtn").hidden=!isOwner;if(!isOwner)editor.hidden=true;}
if(supabaseClient){supabaseClient.auth.getSession().then(({data})=>setOwnerAccess(data.session?.user||null));supabaseClient.auth.onAuthStateChange((_event,session)=>setOwnerAccess(session?.user||null));}
loginForm.addEventListener("submit",async e=>{e.preventDefault();const status=$("ownerLoginStatus");if(!supabaseClient){status.textContent="ระบบเข้าสู่ระบบโหลดไม่สำเร็จ กรุณารีเฟรชหน้าเว็บ";return;}status.textContent="กำลังตรวจสอบบัญชี...";const {data,error}=await supabaseClient.auth.signInWithPassword({email:$("ownerEmail").value.trim(),password:$("ownerPassword").value});if(error){status.textContent="เข้าสู่ระบบไม่สำเร็จ: "+error.message;return;}if(data.user?.id!==OWNER_UID||data.user?.email?.toLowerCase()!==OWNER_EMAIL.toLowerCase()){await supabaseClient.auth.signOut();status.textContent="บัญชีนี้ไม่มีสิทธิ์เข้าตั้งค่าเว็บไซต์";return;}setOwnerAccess(data.user);loginForm.hidden=true;$("ownerLoginBtn").hidden=false;loginForm.reset();status.textContent="";if(!landing.hidden){enterSite();}else{editor.hidden=false;$("ownerSettingsBtn").hidden=false;$("ownerLogoutBtn").hidden=false;} });
$("ownerSettingsBtn").addEventListener("click",()=>{if(isOwner)editor.hidden=!editor.hidden;});
$("ownerLogoutBtn").addEventListener("click",async()=>{await supabaseClient?.auth.signOut();setOwnerAccess(null);editor.hidden=true;$("ownerSettingsBtn").hidden=true;$("ownerLogoutBtn").hidden=true;});
const defaults={name:"ALEX DEV",main:"TU & YO",sub:"I Love You",bottom:"FOREVER IN MY HEART",accent:"#ff28a8",bg:"#16051b",line:"#ffd6f4",heart:"classic",effect:"stars",speed:"normal"};
const pairs=[["nameInput","headerName"],["mainInput","mainMessage"],["subInput","subMessage"],["bottomInput","bottomNote"]];
const configIds=["accentInput","bgInput","lineInput","heartStyle","effectStyle","speedInput"];
function bindText(){pairs.forEach(([a,b])=>$(a).addEventListener("input",()=>$(b).textContent=$(a).value));}
bindText();
$("mainInput").addEventListener("input",()=>$("landingTitle").textContent=$("mainInput").value||"ยินดีต้อนรับ");
function apply(){
 const root=document.documentElement.style;
 root.setProperty("--pink",$("accentInput").value);root.setProperty("--deep",$("bgInput").value);root.setProperty("--line",$("lineInput").value);
 $("heartWrap").className="heart-wrap "+$("heartStyle").value;
 root.setProperty("--speed",$("speedInput").value==="slow"?"4s":$("speedInput").value==="fast"?"1.1s":"2.5s");
}
configIds.forEach(id=>$(id).addEventListener("input",apply));
function currentSettings(){const c={};pairs.forEach(([id])=>c[id]=$(id).value);configIds.forEach(id=>c[id]=$(id).value);return c;}
function applyConfig(c){pairs.forEach(([id,target])=>{if(c[id]!==undefined)$(id).value=c[id];$(target).textContent=$(id).value;});$("landingTitle").textContent=$("mainInput").value||"ยินดีต้อนรับ";configIds.forEach(id=>{if(c[id]!==undefined)$(id).value=c[id];});apply();}
async function persist(){
 try{
  const settings=currentSettings();
  if(sharedMusicPath){settings.musicPath=sharedMusicPath;settings.musicName=sharedMusicName;}else{delete settings.musicPath;delete settings.musicName;}
  const photo=$("couplePhoto").src;
  if(photo.startsWith("data:"))settings.photo=photo;
  localStorage.setItem("lovePageSettings",JSON.stringify(settings));
  if(photo.startsWith("data:"))localStorage.setItem("lovePagePhoto",photo);
  if(!isOwner||!supabaseClient){
   $("saveHint").textContent="บันทึกไว้ในเบราว์เซอร์นี้เท่านั้น กรุณาเข้าสู่ระบบเจ้าของเว็บเพื่อบันทึกให้ทุกคนเห็น";
   return;
  }
  if(settings.photo && settings.photo.length > 2500000){
   $("saveHint").textContent="รูปมีขนาดใหญ่เกินไป กรุณาเลือกรูปที่มีขนาดเล็กลง แล้วบันทึกอีกครั้ง";
   return;
  }
  $("saveHint").textContent="กำลังบันทึกไปยังระบบกลาง...";
  const {error}=await supabaseClient.from("love_settings").upsert({id:1,settings,updated_at:new Date().toISOString()},{onConflict:"id"});
  if(error)throw error;
  $("saveHint").textContent="บันทึกไปยังระบบกลางแล้ว ผู้เข้าชมทุกคนจะเห็นการตั้งค่านี้";
 }catch(e){
  $("saveHint").textContent="บันทึกไม่สำเร็จ: "+(e?.message||"เกิดข้อผิดพลาด");
 }
}
async function loadSharedSettings(){
 try{
  if(!supabaseClient)return;
  const {data,error}=await supabaseClient.from("love_settings").select("settings").eq("id",1).maybeSingle();
  if(error)throw error;
  if(data?.settings){
   const shared={...data.settings};
   const photo=shared.photo;delete shared.photo;
   sharedMusicPath=typeof shared.musicPath==="string"?shared.musicPath:null;
   sharedMusicName=typeof shared.musicName==="string"?shared.musicName:"";
   delete shared.musicPath;delete shared.musicName;
   applyConfig(shared);
   if(sharedMusicPath){setSharedMusic(sharedMusicPath,sharedMusicName);}else{audio.removeAttribute("src");publicMusicBtn.hidden=true;}
   if(typeof photo==="string"&&photo.startsWith("data:")){$("couplePhoto").src=photo;}else{$("couplePhoto").src="photo-placeholder.svg";}
   try{localStorage.setItem("lovePageSettings",JSON.stringify(data.settings));if(photo)localStorage.setItem("lovePagePhoto",photo);else localStorage.removeItem("lovePagePhoto");}catch(e){}
  }
 }catch(e){
  $("saveHint").textContent="โหลดค่าระบบกลางไม่สำเร็จ: "+(e?.message||"เกิดข้อผิดพลาด");
 }
}
$("saveBtn").addEventListener("click",persist);
$("photoInput").addEventListener("change",e=>{
 const f=e.target.files?.[0];if(!f)return;if(!f.type.startsWith("image/"))return alert("กรุณาเลือกไฟล์รูปภาพ");
 const reader=new FileReader();reader.onload=()=>{$("couplePhoto").src=reader.result;persist();};reader.readAsDataURL(f);
});
async function reset(){
 if(isOwner&&sharedMusicPath){const {error}=await supabaseClient.storage.from("love-music").remove([sharedMusicPath]);if(error){$("saveHint").textContent="ลบเพลงเดิมไม่สำเร็จ: "+error.message;return;}}
 sharedMusicPath=null;sharedMusicName="";publicMusicBtn.hidden=true;
 applyConfig({nameInput:defaults.name,mainInput:defaults.main,subInput:defaults.sub,bottomInput:defaults.bottom,accentInput:defaults.accent,bgInput:defaults.bg,lineInput:defaults.line,heartStyle:defaults.heart,effectStyle:defaults.effect,speedInput:defaults.speed});
 $("photoInput").value="";$("couplePhoto").src="photo-placeholder.svg";$("backgroundMusic").pause();$("backgroundMusic").removeAttribute("src");$("musicStatus").textContent="ยังไม่ได้เลือกเพลง";$("musicBtn").textContent="▶ เล่นเพลง";
 try{localStorage.removeItem("lovePageSettings");localStorage.removeItem("lovePagePhoto");}catch(e){}
 $("saveHint").textContent="กำลังบันทึกค่าเริ่มต้น...";
 await persist();
 if(isOwner)$("saveHint").textContent="คืนค่าเริ่มต้นและบันทึกไปยังระบบกลางแล้ว";
}
$("resetBtn").addEventListener("click",reset);
try{const saved=JSON.parse(localStorage.getItem("lovePageSettings")||"null");if(saved)applyConfig(saved);const photo=localStorage.getItem("lovePagePhoto");if(photo)$("couplePhoto").src=photo;}catch(e){}
loadSharedSettings();

// Shared background music: owner uploads once to Supabase Storage; every visitor loads the same public file.
function setSharedMusic(path,name){
 const {data}=supabaseClient.storage.from("love-music").getPublicUrl(path);
 if(!data?.publicUrl)throw new Error("สร้างลิงก์เพลงไม่สำเร็จ");
 audio.src=data.publicUrl;audio.loop=true;sharedMusicPath=path;sharedMusicName=name||"เพลงพื้นหลัง";
 $("musicStatus").textContent=sharedMusicName;publicMusicBtn.hidden=false;
}
async function toggleMusic(button){
 if(!audio.src){$("musicStatus").textContent="ยังไม่มีเพลงที่เจ้าของเว็บอัปโหลด";return;}
 if(audio.paused){try{await audio.play();button.textContent="Ⅱ หยุดเพลง";$("musicBtn").textContent="Ⅱ หยุดเพลง";publicMusicBtn.textContent="Ⅱ หยุดเพลง";}catch(e){$("musicStatus").textContent="กดอีกครั้งเพื่ออนุญาตให้เบราว์เซอร์เล่นเพลง";}}
 else{audio.pause();button.textContent="▶ เล่นเพลง";$("musicBtn").textContent="▶ เล่นเพลง";publicMusicBtn.textContent="▶ เปิดเพลง";}
}
publicMusicBtn.addEventListener("click",()=>toggleMusic(publicMusicBtn));
$("musicBtn").addEventListener("click",()=>toggleMusic($("musicBtn")));
$("musicInput").addEventListener("change",async e=>{
 const file=e.target.files?.[0];if(!file)return;
 if(!isOwner||!supabaseClient){alert("กรุณาเข้าสู่ระบบเจ้าของเว็บก่อนอัปโหลดเพลง");e.target.value="";return;}
 if(file.size>50*1024*1024){alert("ไฟล์เพลงต้องมีขนาดไม่เกิน 50 MB");e.target.value="";return;}
 const allowed=["audio/mpeg","audio/mp3","audio/wav","audio/ogg","audio/mp4","audio/aac"];
 if(file.type&&!allowed.includes(file.type)){alert("ชนิดไฟล์นี้ยังไม่รองรับ กรุณาใช้ MP3, WAV, OGG, M4A หรือ AAC");e.target.value="";return;}
 const rawExt=(file.name.split(".").pop()||"mp3").toLowerCase();
 const ext=({mp3:"mp3",mpeg:"mp3",wav:"wav",ogg:"ogg",oga:"ogg",m4a:"m4a",mp4:"m4a",aac:"aac"})[rawExt]||"mp3";
 const path="background-"+Date.now()+"."+ext;
 $("musicStatus").textContent="กำลังอัปโหลดเพลงไปยังระบบกลาง...";
 try{
  const {error}=await supabaseClient.storage.from("love-music").upload(path,file,{upsert:true,contentType:file.type||"audio/mpeg",cacheControl:"3600"});
  if(error)throw error;
  const oldPath=sharedMusicPath;sharedMusicPath=path;sharedMusicName=file.name;
  setSharedMusic(path,file.name);
  if(oldPath&&oldPath!==path){const removed=await supabaseClient.storage.from("love-music").remove([oldPath]);if(removed.error)console.warn("ลบไฟล์เพลงเก่าไม่สำเร็จ",removed.error);}
  await persist();
  $("musicStatus").textContent="อัปโหลดและบันทึกเพลงส่วนกลางแล้ว";
 }catch(err){
  $("musicStatus").textContent="อัปโหลดเพลงไม่สำเร็จ: "+(err?.message||"เกิดข้อผิดพลาด");
 }
});
audio.addEventListener("ended",()=>{ $("musicBtn").textContent="▶ เล่นเพลง";publicMusicBtn.textContent="▶ เปิดเพลง"; });
audio.addEventListener("pause",()=>{if(audio.currentTime>0){$("musicBtn").textContent="▶ เล่นเพลง";publicMusicBtn.textContent="▶ เปิดเพลง";}});

// Save the preview as PNG using html2canvas (requires internet for its CDN script).
$("imageBtn").addEventListener("click",async()=>{
 if(!window.html2canvas){$("saveHint").textContent="บันทึกภาพต้องเชื่อมต่ออินเทอร์เน็ตเพื่อโหลดตัวช่วย กรุณาลองใหม่";return;}
 try{const canvas=await html2canvas($("scene"),{backgroundColor:null,scale:2});const a=document.createElement("a");a.download="love-page.png";a.href=canvas.toDataURL("image/png");a.click();$("saveHint").textContent="สร้างภาพหน้าเว็บแล้ว";}catch(e){$("saveHint").textContent="ไม่สามารถสร้างภาพได้ในเบราว์เซอร์นี้";}
});
$("shareBtn").addEventListener("click",async()=>{
 const url=location.href;
 if(location.protocol==="file:"){$("saveHint").textContent="หากต้องการแชร์เป็นลิงก์ ให้อัปโหลดโฟลเดอร์นี้ไปยัง GitHub Pages หรือเว็บโฮสต์ก่อน";return;}
 try{if(navigator.share)await navigator.share({title:document.title,text:"เปิดหน้าแรก แล้วกดปุ่มเพื่อดูหน้า Love",url});else{await navigator.clipboard.writeText(url);$("saveHint").textContent="คัดลอกลิงก์แล้ว";}}catch(e){$("saveHint").textContent="ไม่ได้แชร์ลิงก์";}
});

// Sparkles on canvas + floating hearts
const canvas=$("stars"),ctx=canvas.getContext("2d");let stars=[];
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=r.width*d;canvas.height=r.height*d;ctx.setTransform(d,0,0,d,0,0);stars=Array.from({length:115},()=>({x:Math.random()*r.width,y:Math.random()*r.height,r:Math.random()*1.5+.25,a:Math.random(),s:Math.random()*.012+.003}));}
function draw(){const w=canvas.clientWidth,h=canvas.clientHeight;ctx.clearRect(0,0,w,h);if(["stars","both"].includes($("effectStyle").value)){for(const p of stars){p.a+=p.s;if(p.a>1||p.a<.15)p.s*=-1;ctx.globalAlpha=Math.max(.12,Math.min(1,p.a));ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();}}ctx.globalAlpha=1;requestAnimationFrame(draw);}
new ResizeObserver(resize).observe(canvas);resize();draw();
setInterval(()=>{if(!["hearts","both"].includes($("effectStyle").value))return;const el=document.createElement("span");el.className="floating-heart";el.textContent=Math.random()>.5?"♥":"♡";el.style.left=Math.random()*95+"%";el.style.fontSize=(12+Math.random()*18)+"px";el.style.animationDuration=(5+Math.random()*4)+"s";$("scene").appendChild(el);setTimeout(()=>el.remove(),9500);},650);
