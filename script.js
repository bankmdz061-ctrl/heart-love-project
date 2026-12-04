const $=id=>document.getElementById(id);
const defaults={name:"ALEX DEV",main:"TU & YO",sub:"I Love You",bottom:"FOREVER IN MY HEART",accent:"#ff28a8",bg:"#16051b",line:"#ffd6f4",heart:"classic",effect:"stars",speed:"normal"};
const pairs=[["nameInput","headerName"],["mainInput","mainMessage"],["subInput","subMessage"],["bottomInput","bottomNote"]];
const configIds=["accentInput","bgInput","lineInput","heartStyle","effectStyle","speedInput"];
function bindText(){pairs.forEach(([a,b])=>$(a).addEventListener("input",()=>$(b).textContent=$(a).value));}
bindText();
function apply(){
 const root=document.documentElement.style;
 root.setProperty("--pink",$("accentInput").value);root.setProperty("--deep",$("bgInput").value);root.setProperty("--line",$("lineInput").value);
 $("heartWrap").className="heart-wrap "+$("heartStyle").value;
 root.setProperty("--speed",$("speedInput").value==="slow"?"4s":$("speedInput").value==="fast"?"1.1s":"2.5s");
}
configIds.forEach(id=>$(id).addEventListener("input",apply));
function currentSettings(){const c={};pairs.forEach(([id])=>c[id]=$(id).value);configIds.forEach(id=>c[id]=$(id).value);return c;}
function applyConfig(c){pairs.forEach(([id,target])=>{if(c[id]!==undefined)$(id).value=c[id];$(target).textContent=$(id).value;});configIds.forEach(id=>{if(c[id]!==undefined)$(id).value=c[id];});apply();}
async function persist(){
 try{
  localStorage.setItem("lovePageSettings",JSON.stringify(currentSettings()));
  const photo=$("couplePhoto").src;
  if(photo.startsWith("data:"))localStorage.setItem("lovePagePhoto",photo);
  $("saveHint").textContent="บันทึกข้อความ สี และรูปภาพแล้วในเบราว์เซอร์นี้";
 }catch(e){$("saveHint").textContent="พื้นที่จัดเก็บเต็มหรือรูปใหญ่เกินไป ลองใช้รูปขนาดเล็กลง";}
}
$("saveBtn").addEventListener("click",persist);
$("photoInput").addEventListener("change",e=>{
 const f=e.target.files?.[0];if(!f)return;if(!f.type.startsWith("image/"))return alert("กรุณาเลือกไฟล์รูปภาพ");
 const reader=new FileReader();reader.onload=()=>{$("couplePhoto").src=reader.result;persist();};reader.readAsDataURL(f);
});
function reset(){
 applyConfig({nameInput:defaults.name,mainInput:defaults.main,subInput:defaults.sub,bottomInput:defaults.bottom,accentInput:defaults.accent,bgInput:defaults.bg,lineInput:defaults.line,heartStyle:defaults.heart,effectStyle:defaults.effect,speedInput:defaults.speed});
 $("photoInput").value="";$("couplePhoto").src="photo-placeholder.svg";$("backgroundMusic").pause();$("backgroundMusic").removeAttribute("src");$("musicStatus").textContent="ยังไม่ได้เลือกเพลง";$("musicBtn").textContent="▶ เล่นเพลง";
 try{localStorage.removeItem("lovePageSettings");localStorage.removeItem("lovePagePhoto");}catch(e){}
 $("saveHint").textContent="คืนค่าเริ่มต้นแล้ว";
}
$("resetBtn").addEventListener("click",reset);
try{const saved=JSON.parse(localStorage.getItem("lovePageSettings")||"null");if(saved)applyConfig(saved);const photo=localStorage.getItem("lovePagePhoto");if(photo)$("couplePhoto").src=photo;}catch(e){}

// Background music is selected by the visitor; browsers require a user gesture to play.
const audio=$("backgroundMusic");
$("musicInput").addEventListener("change",e=>{const f=e.target.files?.[0];if(!f)return;audio.src=URL.createObjectURL(f);$("musicStatus").textContent=f.name;$("musicBtn").textContent="▶ เล่นเพลง";});
$("musicBtn").addEventListener("click",async()=>{if(!audio.src){$("musicStatus").textContent="กรุณาเลือกไฟล์เพลงก่อน";return;}if(audio.paused){try{await audio.play();$("musicBtn").textContent="Ⅱ หยุดเพลง";}catch(e){$("musicStatus").textContent="เบราว์เซอร์ไม่อนุญาตให้เล่นเพลง";}}else{audio.pause();$("musicBtn").textContent="▶ เล่นเพลง";}});
audio.addEventListener("ended",()=>$("musicBtn").textContent="▶ เล่นเพลง");

// Save the preview as PNG using html2canvas (requires internet for its CDN script).
$("imageBtn").addEventListener("click",async()=>{
 if(!window.html2canvas){$("saveHint").textContent="บันทึกภาพต้องเชื่อมต่ออินเทอร์เน็ตเพื่อโหลดตัวช่วย กรุณาลองใหม่";return;}
 try{const canvas=await html2canvas($("scene"),{backgroundColor:null,scale:2});const a=document.createElement("a");a.download="love-page.png";a.href=canvas.toDataURL("image/png");a.click();$("saveHint").textContent="สร้างภาพหน้าเว็บแล้ว";}catch(e){$("saveHint").textContent="ไม่สามารถสร้างภาพได้ในเบราว์เซอร์นี้";}
});
$("shareBtn").addEventListener("click",async()=>{
 const url=location.href;
 if(location.protocol==="file:"){$("saveHint").textContent="หากต้องการแชร์เป็นลิงก์ ให้อัปโหลดโฟลเดอร์นี้ไปยัง GitHub Pages หรือเว็บโฮสต์ก่อน";return;}
 try{if(navigator.share)await navigator.share({title:document.title,text:"ดูหน้า Love ของฉัน",url});else{await navigator.clipboard.writeText(url);$("saveHint").textContent="คัดลอกลิงก์แล้ว";}}catch(e){$("saveHint").textContent="ไม่ได้แชร์ลิงก์";}
});

// Sparkles on canvas + floating hearts
const canvas=$("stars"),ctx=canvas.getContext("2d");let stars=[];
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=r.width*d;canvas.height=r.height*d;ctx.setTransform(d,0,0,d,0,0);stars=Array.from({length:115},()=>({x:Math.random()*r.width,y:Math.random()*r.height,r:Math.random()*1.5+.25,a:Math.random(),s:Math.random()*.012+.003}));}
function draw(){const w=canvas.clientWidth,h=canvas.clientHeight;ctx.clearRect(0,0,w,h);if(["stars","both"].includes($("effectStyle").value)){for(const p of stars){p.a+=p.s;if(p.a>1||p.a<.15)p.s*=-1;ctx.globalAlpha=Math.max(.12,Math.min(1,p.a));ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();}}ctx.globalAlpha=1;requestAnimationFrame(draw);}
new ResizeObserver(resize).observe(canvas);resize();draw();
setInterval(()=>{if(!["hearts","both"].includes($("effectStyle").value))return;const el=document.createElement("span");el.className="floating-heart";el.textContent=Math.random()>.5?"♥":"♡";el.style.left=Math.random()*95+"%";el.style.fontSize=(12+Math.random()*18)+"px";el.style.animationDuration=(5+Math.random()*4)+"s";$("scene").appendChild(el);setTimeout(()=>el.remove(),9500);},650);
