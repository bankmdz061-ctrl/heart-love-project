
const $ = id => document.getElementById(id);

const landing = $("landing");
const topbar = $("siteTopbar");
const scene = $("scene");
const editor = $("editor");

const SUPABASE_URL = "https://jielynmwejeudyiqqyoa.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_ibfRdZ6iunoPqjl2MtjTLQ_BCqOyaZX";
const OWNER_EMAIL = "bankmdz061@gmail.com";
const OWNER_UID = "ac61d863-563c-4d25-b771-ffe6b78b916c";

const supabaseClient = window.supabase?.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

const audio = $("backgroundMusic");
const publicMusicBtn = $("publicMusicBtn");
const loginForm = $("ownerLoginForm");

let isOwner = false;
let sharedMusicPath = null;
let sharedMusicName = "";

const defaults = {
  name: "ALEX DEV",
  main: "TU & YO",
  sub: "I Love You",
  bottom: "FOREVER IN MY HEART",
  accent: "#ff28a8",
  bg: "#16051b",
  line: "#ffd6f4",
  heart: "classic",
  effect: "stars",
  speed: "normal"
};

const pairs = [
  ["nameInput", "headerName"],
  ["mainInput", "mainMessage"],
  ["subInput", "subMessage"],
  ["bottomInput", "bottomNote"]
];

const configIds = [
  "accentInput",
  "bgInput",
  "lineInput",
  "heartStyle",
  "effectStyle",
  "speedInput"
];

// ------------------------------
// Page navigation
// ------------------------------

function enterSite() {
  landing.hidden = true;
  topbar.hidden = false;
  scene.hidden = false;
  editor.hidden = !isOwner;

  $("ownerSettingsBtn").hidden = !isOwner;
  $("ownerLogoutBtn").hidden = !isOwner;

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function goHome() {
  landing.hidden = false;
  topbar.hidden = true;
  scene.hidden = true;
  editor.hidden = true;

  window.scrollTo({ top: 0, behavior: "smooth" });
}

$("enterBtn").addEventListener("click", enterSite);
$("homeBtn").addEventListener("click", goHome);

// ------------------------------
// Owner login
// ------------------------------

$("ownerLoginBtn").addEventListener("click", () => {
  loginForm.hidden = false;
  $("ownerLoginBtn").hidden = true;
  $("ownerLoginStatus").textContent = "";
});

$("cancelOwnerLogin").addEventListener("click", () => {
  loginForm.hidden = true;
  $("ownerLoginBtn").hidden = false;
  loginForm.reset();
});

function setOwnerAccess(user) {
  isOwner =
    !!user &&
    user.id === OWNER_UID &&
    user.email?.toLowerCase() === OWNER_EMAIL.toLowerCase();

  $("ownerSettingsBtn").hidden = !isOwner;
  $("ownerLogoutBtn").hidden = !isOwner;

  if (!isOwner) {
    editor.hidden = true;
  }
}

if (supabaseClient) {
  supabaseClient.auth.getSession().then(({ data, error }) => {
    if (!error) {
      setOwnerAccess(data.session?.user || null);
    }
  });

  supabaseClient.auth.onAuthStateChange((_event, session) => {
    setOwnerAccess(session?.user || null);
  });
}

loginForm.addEventListener("submit", async e => {
  e.preventDefault();

  const status = $("ownerLoginStatus");

  if (!supabaseClient) {
    status.textContent = "ระบบเข้าสู่ระบบโหลดไม่สำเร็จ กรุณารีเฟรชหน้าเว็บ";
    return;
  }

  status.textContent = "กำลังตรวจสอบบัญชี...";

  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: $("ownerEmail").value.trim(),
    password: $("ownerPassword").value
  });

  if (error) {
    status.textContent = "เข้าสู่ระบบไม่สำเร็จ: " + error.message;
    return;
  }

  if (
    data.user?.id !== OWNER_UID ||
    data.user?.email?.toLowerCase() !== OWNER_EMAIL.toLowerCase()
  ) {
    await supabaseClient.auth.signOut();
    status.textContent = "บัญชีนี้ไม่มีสิทธิ์เข้าตั้งค่าเว็บไซต์";
    return;
  }

  setOwnerAccess(data.user);

  loginForm.hidden = true;
  $("ownerLoginBtn").hidden = false;
  loginForm.reset();
  status.textContent = "";

  if (!landing.hidden) {
    enterSite();
  } else {
    editor.hidden = false;
    $("ownerSettingsBtn").hidden = false;
    $("ownerLogoutBtn").hidden = false;
  }
});

$("ownerSettingsBtn").addEventListener("click", () => {
  if (isOwner) {
    editor.hidden = !editor.hidden;
  }
});

$("ownerLogoutBtn").addEventListener("click", async () => {
  await supabaseClient?.auth.signOut();
  setOwnerAccess(null);
  editor.hidden = true;
});

// ------------------------------
// Text and appearance settings
// ------------------------------

function bindText() {
  pairs.forEach(([inputId, targetId]) => {
    $(inputId).addEventListener("input", () => {
      $(targetId).textContent = $(inputId).value;
    });
  });
}

bindText();

$("mainInput").addEventListener("input", () => {
  $("landingTitle").textContent =
    $("mainInput").value || "ยินดีต้อนรับ";
});

function apply() {
  const root = document.documentElement.style;

  root.setProperty("--pink", $("accentInput").value);
  root.setProperty("--deep", $("bgInput").value);
  root.setProperty("--line", $("lineInput").value);

  $("heartWrap").className =
    "heart-wrap " + $("heartStyle").value;

  root.setProperty(
    "--speed",
    $("speedInput").value === "slow"
      ? "4s"
      : $("speedInput").value === "fast"
        ? "1.1s"
        : "2.5s"
  );
}

configIds.forEach(id => {
  $(id).addEventListener("input", apply);
});

function currentSettings() {
  const config = {};

  pairs.forEach(([id]) => {
    config[id] = $(id).value;
  });

  configIds.forEach(id => {
    config[id] = $(id).value;
  });

  return config;
}

function applyConfig(config) {
  pairs.forEach(([id, target]) => {
    if (config[id] !== undefined) {
      $(id).value = config[id];
    }

    $(target).textContent = $(id).value;
  });

  $("landingTitle").textContent =
    $("mainInput").value || "ยินดีต้อนรับ";

  configIds.forEach(id => {
    if (config[id] !== undefined) {
      $(id).value = config[id];
    }
  });

  apply();
}

// ------------------------------
// Shared music
// ------------------------------

function syncMusicButtons() {
  const playing = !audio.paused;

  $("musicBtn").textContent =
    playing ? "Ⅱ หยุดเพลง" : "▶ เล่นเพลง";

  publicMusicBtn.textContent =
    playing ? "Ⅱ หยุดเพลง" : "▶ เปิดเพลง";

  publicMusicBtn.hidden = !audio.getAttribute("src");
}

function setSharedMusic(path, name) {
  if (!supabaseClient || !path) {
    throw new Error("ไม่พบไฟล์เพลง");
  }

  const { data } = supabaseClient.storage
    .from("love-music")
    .getPublicUrl(path);

  if (!data?.publicUrl) {
    throw new Error("สร้างลิงก์เพลงไม่สำเร็จ");
  }

  audio.pause();
  audio.src = data.publicUrl;
  audio.loop = true;

  sharedMusicPath = path;
  sharedMusicName = name || "เพลงพื้นหลัง";

  $("musicStatus").textContent = sharedMusicName;

  syncMusicButtons();
}

function clearSharedMusic() {
  audio.pause();
  audio.removeAttribute("src");
  audio.load();

  sharedMusicPath = null;
  sharedMusicName = "";

  $("musicStatus").textContent = "ยังไม่ได้เลือกเพลง";

  syncMusicButtons();
}

async function toggleMusic() {
  if (!audio.getAttribute("src")) {
    $("musicStatus").textContent =
      "ยังไม่มีเพลงที่เจ้าของเว็บอัปโหลด";
    return;
  }

  if (audio.paused) {
    try {
      await audio.play();
      syncMusicButtons();
    } catch (error) {
      $("musicStatus").textContent =
        "ไม่สามารถเล่นเพลงได้ กรุณากดเล่นอีกครั้ง";
    }
  } else {
    audio.pause();
    syncMusicButtons();
  }
}

publicMusicBtn.addEventListener("click", toggleMusic);
$("musicBtn").addEventListener("click", toggleMusic);

audio.addEventListener("play", syncMusicButtons);
audio.addEventListener("pause", syncMusicButtons);
audio.addEventListener("ended", syncMusicButtons);

// ------------------------------
// Save settings
// ------------------------------

async function persist() {
  try {
    const settings = currentSettings();

    // เก็บข้อมูลเพลงเดิมไว้เสมอ เว้นแต่จะสั่งล้างโดยตรง
    if (sharedMusicPath) {
      settings.musicPath = sharedMusicPath;
      settings.musicName = sharedMusicName;
    }

    const photo = $("couplePhoto").src;

    if (photo.startsWith("data:")) {
      settings.photo = photo;
    }

    localStorage.setItem(
      "lovePageSettings",
      JSON.stringify(settings)
    );

    if (photo.startsWith("data:")) {
      localStorage.setItem("lovePagePhoto", photo);
    }

    if (!isOwner || !supabaseClient) {
      $("saveHint").textContent =
        "บันทึกไว้ในเบราว์เซอร์นี้เท่านั้น กรุณาเข้าสู่ระบบเจ้าของเว็บเพื่อบันทึกให้ทุกคนเห็น";

      return true;
    }

    if (settings.photo && settings.photo.length > 2500000) {
      $("saveHint").textContent =
        "รูปมีขนาดใหญ่เกินไป กรุณาเลือกรูปที่มีขนาดเล็กลง";

      return false;
    }

    $("saveHint").textContent =
      "กำลังบันทึกไปยังระบบกลาง...";

    const { error } = await supabaseClient
      .from("love_settings")
      .upsert(
        {
          id: 1,
          settings,
          updated_at: new Date().toISOString()
        },
        { onConflict: "id" }
      );

    if (error) throw error;

    $("saveHint").textContent =
      "บันทึกไปยังระบบกลางแล้ว ผู้เข้าชมทุกคนจะเห็นการตั้งค่านี้";

    return true;

  } catch (error) {
    $("saveHint").textContent =
      "บันทึกไม่สำเร็จ: " +
      (error?.message || "เกิดข้อผิดพลาด");

    return false;
  }
}

$("saveBtn").addEventListener("click", persist);

// ------------------------------
// Load shared settings
// ------------------------------

async function loadSharedSettings() {
  try {
    if (!supabaseClient) return;

    const { data, error } = await supabaseClient
      .from("love_settings")
      .select("settings")
      .eq("id", 1)
      .maybeSingle();

    if (error) throw error;

    if (!data?.settings) {
      return;
    }

    const shared = { ...data.settings };

    const photo = shared.photo;
    delete shared.photo;

    const musicPath =
      typeof shared.musicPath === "string"
        ? shared.musicPath
        : null;

    const musicName =
      typeof shared.musicName === "string"
        ? shared.musicName
        : "";

    delete shared.musicPath;
    delete shared.musicName;

    applyConfig(shared);

    if (musicPath) {
      setSharedMusic(musicPath, musicName);
    } else {
      clearSharedMusic();
    }

    if (typeof photo === "string" && photo.startsWith("data:")) {
      $("couplePhoto").src = photo;
    } else {
      $("couplePhoto").src = "photo-placeholder.svg";
    }

    try {
      localStorage.setItem(
        "lovePageSettings",
        JSON.stringify(data.settings)
      );

      if (photo) {
        localStorage.setItem("lovePagePhoto", photo);
      } else {
        localStorage.removeItem("lovePagePhoto");
      }
    } catch (error) {
      console.warn("บันทึกข้อมูลในเครื่องไม่สำเร็จ", error);
    }

  } catch (error) {
    $("saveHint").textContent =
      "โหลดค่าระบบกลางไม่สำเร็จ: " +
      (error?.message || "เกิดข้อผิดพลาด");
  }
}

const sharedSettingsReady = loadSharedSettings();

// ------------------------------
// Photo upload
// ------------------------------

$("photoInput").addEventListener("change", event => {
  const file = event.target.files?.[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("กรุณาเลือกไฟล์รูปภาพ");
    return;
  }

  const reader = new FileReader();

  reader.onload = async () => {
    $("couplePhoto").src = reader.result;
    await persist();
  };

  reader.readAsDataURL(file);
});

// ------------------------------
// Upload shared music
// ------------------------------

$("musicInput").addEventListener("change", async event => {
  const file = event.target.files?.[0];

  if (!file) return;

  if (!isOwner || !supabaseClient) {
    alert("กรุณาเข้าสู่ระบบเจ้าของเว็บก่อนอัปโหลดเพลง");
    event.target.value = "";
    return;
  }

  if (file.size > 50 * 1024 * 1024) {
    alert("ไฟล์เพลงต้องมีขนาดไม่เกิน 50 MB");
    event.target.value = "";
    return;
  }

  const allowed = [
    "audio/mpeg",
    "audio/mp3",
    "audio/wav",
    "audio/ogg",
    "audio/mp4",
    "audio/aac",
    "audio/x-m4a"
  ];

  if (file.type && !allowed.includes(file.type)) {
    alert("ชนิดไฟล์นี้ยังไม่รองรับ กรุณาใช้ MP3, WAV, OGG, M4A หรือ AAC");
    event.target.value = "";
    return;
  }

  await sharedSettingsReady;

  const rawExt = (file.name.split(".").pop() || "mp3").toLowerCase();

  const ext = {
    mp3: "mp3",
    mpeg: "mp3",
    wav: "wav",
    ogg: "ogg",
    oga: "ogg",
    m4a: "m4a",
    mp4: "m4a",
    aac: "aac"
  }[rawExt] || "mp3";

  const path =
    "background-" + Date.now() + "-" +
    Math.random().toString(36).slice(2, 8) + "." + ext;

  const oldPath = sharedMusicPath;
  const oldName = sharedMusicName;
  const oldUrl = audio.getAttribute("src");

  $("musicStatus").textContent =
    "กำลังอัปโหลดเพลงไปยังระบบกลาง...";

  try {
    const { error: uploadError } = await supabaseClient
      .storage
      .from("love-music")
      .upload(path, file, {
        upsert: false,
        contentType: file.type || "audio/mpeg",
        cacheControl: "3600"
      });

    if (uploadError) throw uploadError;

    // เปลี่ยนไปใช้เพลงใหม่ชั่วคราว แล้วบันทึกการตั้งค่าก่อน
    sharedMusicPath = path;
    sharedMusicName = file.name;

    setSharedMusic(path, file.name);

    const saved = await persist();

    if (!saved) {
      // ถ้าบันทึกไม่สำเร็จ ให้กลับไปใช้เพลงเก่า
      sharedMusicPath = oldPath;
      sharedMusicName = oldName;

      audio.pause();

      if (oldUrl) {
        audio.src = oldUrl;
      } else {
        audio.removeAttribute("src");
      }

      syncMusicButtons();

      await supabaseClient.storage
        .from("love-music")
        .remove([path]);

      $("musicStatus").textContent =
        "บันทึกเพลงใหม่ไม่สำเร็จ เพลงเดิมยังคงอยู่";

      return;
    }

    // ลบเพลงเก่าหลังจากบันทึกเพลงใหม่สำเร็จเท่านั้น
    if (oldPath && oldPath !== path) {
      const { error: removeError } = await supabaseClient
        .storage
        .from("love-music")
        .remove([oldPath]);

      if (removeError) {
        console.warn("ลบไฟล์เพลงเก่าไม่สำเร็จ", removeError);
      }
    }

    $("musicStatus").textContent =
      "อัปโหลดและบันทึกเพลงส่วนกลางแล้ว";

    syncMusicButtons();

  } catch (error) {
    sharedMusicPath = oldPath;
    sharedMusicName = oldName;

    audio.pause();

    if (oldUrl) {
      audio.src = oldUrl;
    } else {
      audio.removeAttribute("src");
    }

    syncMusicButtons();

    $("musicStatus").textContent =
      "อัปโหลดเพลงไม่สำเร็จ: " +
      (error?.message || "เกิดข้อผิดพลาด");

  } finally {
    event.target.value = "";
  }
});

// ------------------------------
// Reset settings
// ------------------------------

async function reset() {
  if (!confirm("ต้องการคืนค่าหน้าเว็บไซต์เป็นค่าเริ่มต้นใช่ไหม?")) {
    return;
  }

  await sharedSettingsReady;

  const oldPath = sharedMusicPath;

  applyConfig({
    nameInput: defaults.name,
    mainInput: defaults.main,
    subInput: defaults.sub,
    bottomInput: defaults.bottom,
    accentInput: defaults.accent,
    bgInput: defaults.bg,
    lineInput: defaults.line,
    heartStyle: defaults.heart,
    effectStyle: defaults.effect,
    speedInput: defaults.speed
  });

  $("photoInput").value = "";
  $("couplePhoto").src = "photo-placeholder.svg";

  clearSharedMusic();

  try {
    localStorage.removeItem("lovePageSettings");
    localStorage.removeItem("lovePagePhoto");
  } catch (error) {}

  const saved = await persist();

  if (!saved) {
    $("saveHint").textContent =
      "บันทึกค่าเริ่มต้นไม่สำเร็จ จึงยังไม่ลบไฟล์เพลงเก่า";

    return;
  }

  // ลบเพลงเก่าหลังจากล้างการตั้งค่าบนระบบกลางสำเร็จ
  if (isOwner && oldPath) {
    const { error } = await supabaseClient
      .storage
      .from("love-music")
      .remove([oldPath]);

    if (error) {
      $("saveHint").textContent =
        "คืนค่าแล้ว แต่ลบไฟล์เพลงเก่าไม่สำเร็จ: " + error.message;
      return;
    }
  }

  $("musicStatus").textContent = "ยังไม่ได้เลือกเพลง";
  $("saveHint").textContent =
    "คืนค่าเริ่มต้นและบันทึกไปยังระบบกลางแล้ว";
}

$("resetBtn").addEventListener("click", reset);

// ------------------------------
// Restore local settings first
// Shared settings will replace these when loaded
// ------------------------------

try {
  const saved = JSON.parse(
    localStorage.getItem("lovePageSettings") || "null"
  );

  if (saved) {
    applyConfig(saved);
  }

  const photo = localStorage.getItem("lovePagePhoto");

  if (photo) {
    $("couplePhoto").src = photo;
  }
} catch (error) {
  console.warn("โหลดการตั้งค่าในเครื่องไม่สำเร็จ", error);
}

// ------------------------------
// Save preview as PNG
// ------------------------------

$("imageBtn").addEventListener("click", async () => {
  if (!window.html2canvas) {
    $("saveHint").textContent =
      "บันทึกภาพต้องเชื่อมต่ออินเทอร์เน็ตเพื่อโหลดตัวช่วย กรุณาลองใหม่";
    return;
  }

  try {
    const canvas = await html2canvas($("scene"), {
      backgroundColor: null,
      scale: 2
    });

    const link = document.createElement("a");
    link.download = "love-page.png";
    link.href = canvas.toDataURL("image/png");
    link.click();

    $("saveHint").textContent = "สร้างภาพหน้าเว็บแล้ว";

  } catch (error) {
    $("saveHint").textContent =
      "ไม่สามารถสร้างภาพได้ในเบราว์เซอร์นี้";
  }
});

// ------------------------------
// Share page
// ------------------------------

$("shareBtn").addEventListener("click", async () => {
  const url = location.href;

  if (location.protocol === "file:") {
    $("saveHint").textContent =
      "หากต้องการแชร์เป็นลิงก์ ให้อัปโหลดโฟลเดอร์นี้ไปยัง GitHub Pages ก่อน";
    return;
  }

  try {
    if (navigator.share) {
      await navigator.share({
        title: document.title,
        text: "เปิดหน้าแรก แล้วกดปุ่มเพื่อดูหน้า Love",
        url
      });
    } else {
      await navigator.clipboard.writeText(url);
      $("saveHint").textContent = "คัดลอกลิงก์แล้ว";
    }
  } catch (error) {
    $("saveHint").textContent = "ไม่ได้แชร์ลิงก์";
  }
});

// ------------------------------
// Sparkles and floating hearts
// ------------------------------

const canvas = $("stars");
const ctx = canvas.getContext("2d");

let stars = [];

function resize() {
  const rect = canvas.getBoundingClientRect();
  const ratio = Math.min(devicePixelRatio || 1, 2);

  canvas.width = rect.width * ratio;
  canvas.height = rect.height * ratio;

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  stars = Array.from({ length: 115 }, () => ({
    x: Math.random() * rect.width,
    y: Math.random() * rect.height,
    r: Math.random() * 1.5 + 0.25,
    a: Math.random(),
    s: Math.random() * 0.012 + 0.003
  }));
}

function draw() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;

  ctx.clearRect(0, 0, width, height);

  if (["stars", "both"].includes($("effectStyle").value)) {
    for (const star of stars) {
      star.a += star.s;

      if (star.a > 1 || star.a < 0.15) {
        star.s *= -1;
      }

      ctx.globalAlpha = Math.max(
        0.12,
        Math.min(1, star.a)
      );

      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.globalAlpha = 1;

  requestAnimationFrame(draw);
}

if (window.ResizeObserver && ctx) {
  new ResizeObserver(resize).observe(canvas);
} else {
  window.addEventListener("resize", resize);
}

resize();
draw();

setInterval(() => {
  if (!["hearts", "both"].includes($("effectStyle").value)) {
    return;
  }

  const heart = document.createElement("span");

  heart.className = "floating-heart";
  heart.textContent = Math.random() > 0.5 ? "♥" : "♡";
  heart.style.left = Math.random() * 95 + "%";
  heart.style.fontSize = (12 + Math.random() * 18) + "px";
  heart.style.animationDuration = (5 + Math.random() * 4) + "s";

  $("scene").appendChild(heart);

  setTimeout(() => heart.remove(), 9500);
}, 650);
