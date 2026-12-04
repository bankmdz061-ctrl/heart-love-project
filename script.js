const $ = id => document.getElementById(id);

const landing = $("landing");
const topbar = $("siteTopbar");
const scene = $("scene");
const editor = $("editor");

function enterSite() {
  landing.hidden = true;
  topbar.hidden = false;
  scene.hidden = false;
  editor.hidden = !isOwner;

  $("ownerSettingsBtn").hidden = !isOwner;
  $("ownerLogoutBtn").hidden = !isOwner;

  window.scrollTo({ top: 0, behavior: "smooth" });

  setTimeout(resize, 50);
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

// Supabase configuration
const SUPABASE_URL = "https://jielynmwejeudyiqqyoa.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_ibfRdZ6iunoPqjl2MtjTLQ_BCqOyaZX";

const OWNER_EMAIL = "bankmdz061@gmail.com";
const OWNER_UID = "ac61d863-563c-4d25-b771-ffe6b78b916c";

const supabaseClient = window.supabase?.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

let isOwner = false;

const loginForm = $("ownerLoginForm");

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
  isOwner = !!user &&
    user.id === OWNER_UID &&
    user.email?.toLowerCase() === OWNER_EMAIL.toLowerCase();

  $("ownerSettingsBtn").hidden = !isOwner;
  $("ownerLogoutBtn").hidden = !isOwner;

  if (!isOwner) {
    editor.hidden = true;
  } else if (!landing.hidden) {
    editor.hidden = false;
  }
}

if (supabaseClient) {
  supabaseClient.auth.getSession().then(({ data }) => {
    setOwnerAccess(data.session?.user || null);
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
  $("ownerSettingsBtn").hidden = true;
  $("ownerLogoutBtn").hidden = true;
});

// Default settings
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
  $(id).addEventListener("change", apply);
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

// Save settings
async function persist() {
  try {
    const settings = currentSettings();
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
    } else {
      localStorage.removeItem("lovePagePhoto");
    }

    if (!isOwner || !supabaseClient) {
      $("saveHint").textContent =
        "บันทึกไว้ในเบราว์เซอร์นี้เท่านั้น กรุณาเข้าสู่ระบบเจ้าของเว็บเพื่อบันทึกให้ทุกคนเห็น";
      return;
    }

    if (settings.photo && settings.photo.length > 2500000) {
      $("saveHint").textContent =
        "รูปมีขนาดใหญ่เกินไป กรุณาเลือกรูปที่มีขนาดเล็กลง แล้วบันทึกอีกครั้ง";
      return;
    }

    $("saveHint").textContent = "กำลังบันทึกไปยังระบบกลาง...";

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

  } catch (error) {
    $("saveHint").textContent =
      "บันทึกไม่สำเร็จ: " +
      (error?.message || "เกิดข้อผิดพลาด");
  }
}

// Load shared settings
async function loadSharedSettings() {
  try {
    if (!supabaseClient) return;

    const { data, error } = await supabaseClient
      .from("love_settings")
      .select("settings")
      .eq("id", 1)
      .maybeSingle();

    if (error) throw error;

    if (data?.settings) {
      const shared = { ...data.settings };
      const photo = shared.photo;

      delete shared.photo;

      applyConfig(shared);

      if (
        typeof photo === "string" &&
        photo.startsWith("data:")
      ) {
        $("couplePhoto").src = photo;
      } else {
        $("couplePhoto").src = "photo-placeholder.svg";
      }

      localStorage.setItem(
        "lovePageSettings",
        JSON.stringify(data.settings)
      );

      if (photo) {
        localStorage.setItem("lovePagePhoto", photo);
      } else {
        localStorage.removeItem("lovePagePhoto");
      }
    }

  } catch (error) {
    $("saveHint").textContent =
      "โหลดค่าระบบกลางไม่สำเร็จ: " +
      (error?.message || "เกิดข้อผิดพลาด");
  }
}

$("saveBtn").addEventListener("click", persist);

// Select photo
$("photoInput").addEventListener("change", e => {
  const file = e.target.files?.[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("กรุณาเลือกไฟล์รูปภาพ");
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    $("couplePhoto").src = reader.result;
    persist();
  };

  reader.readAsDataURL(file);
});

// Reset settings
async function reset() {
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

  $("backgroundMusic").pause();
  $("backgroundMusic").removeAttribute("src");

  $("musicStatus").textContent = "ยังไม่ได้เลือกเพลง";
  $("musicBtn").textContent = "▶ เล่นเพลง";

  localStorage.removeItem("lovePageSettings");
  localStorage.removeItem("lovePagePhoto");

  $("saveHint").textContent = "กำลังบันทึกค่าเริ่มต้น...";

  await persist();

  if (isOwner) {
    $("saveHint").textContent =
      "คืนค่าเริ่มต้นและบันทึกไปยังระบบกลางแล้ว";
  }
}

$("resetBtn").addEventListener("click", reset);

// Restore local settings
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
  console.error("Local settings error:", error);
}

loadSharedSettings();

// Background music
const audio = $("backgroundMusic");

$("musicInput").addEventListener("change", e => {
  const file = e.target.files?.[0];

  if (!file) return;

  audio.src = URL.createObjectURL(file);

  $("musicStatus").textContent = file.name;
  $("musicBtn").textContent = "▶ เล่นเพลง";
});

$("musicBtn").addEventListener("click", async () => {
  if (!audio.src) {
    $("musicStatus").textContent = "กรุณาเลือกไฟล์เพลงก่อน";
    return;
  }

  if (audio.paused) {
    try {
      await audio.play();
      $("musicBtn").textContent = "Ⅱ หยุดเพลง";
    } catch (error) {
      $("musicStatus").textContent =
        "เบราว์เซอร์ไม่อนุญาตให้เล่นเพลง";
    }
  } else {
    audio.pause();
    $("musicBtn").textContent = "▶ เล่นเพลง";
  }
});

audio.addEventListener("ended", () => {
  $("musicBtn").textContent = "▶ เล่นเพลง";
});

// Save PNG
$("imageBtn").addEventListener("click", async () => {
  if (!window.html2canvas) {
    $("saveHint").textContent =
      "บันทึกภาพต้องเชื่อมต่ออินเทอร์เน็ตเพื่อโหลดตัวช่วย กรุณาลองใหม่";
    return;
  }

  try {
    const canvasImage = await html2canvas($("scene"), {
      backgroundColor: null,
      scale: 2
    });

    const link = document.createElement("a");

    link.download = "love-page.png";
    link.href = canvasImage.toDataURL("image/png");
    link.click();

    $("saveHint").textContent = "สร้างภาพหน้าเว็บแล้ว";

  } catch (error) {
    $("saveHint").textContent =
      "ไม่สามารถสร้างภาพได้ในเบราว์เซอร์นี้";
  }
});

// Share website
$("shareBtn").addEventListener("click", async () => {
  const url = location.href;

  if (location.protocol === "file:") {
    $("saveHint").textContent =
      "หากต้องการแชร์เป็นลิงก์ ให้อัปโหลดโฟลเดอร์นี้ไปยัง GitHub Pages หรือเว็บโฮสต์ก่อน";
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

// Sparkles and floating hearts
const canvas = $("stars");
const ctx = canvas.getContext("2d");

let stars = [];

function resize() {
  const rect = canvas.getBoundingClientRect();
  const d = Math.min(devicePixelRatio || 1, 2);

  canvas.width = rect.width * d;
  canvas.height = rect.height * d;

  ctx.setTransform(d, 0, 0, d, 0, 0);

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
    for (const point of stars) {
      point.a += point.s;

      if (point.a > 1 || point.a < 0.15) {
        point.s *= -1;
      }

      ctx.globalAlpha = Math.max(
        0.12,
        Math.min(1, point.a)
      );

      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(point.x, point.y, point.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.globalAlpha = 1;
  requestAnimationFrame(draw);
}

new ResizeObserver(resize).observe(canvas);

resize();
draw();

setInterval(() => {
  if (!["hearts", "both"].includes($("effectStyle").value)) {
    return;
  }

  const element = document.createElement("span");

  element.className = "floating-heart";
  element.textContent = Math.random() > 0.5 ? "♥" : "♡";
  element.style.left = Math.random() * 95 + "%";
  element.style.fontSize = (12 + Math.random() * 18) + "px";
  element.style.animationDuration = (5 + Math.random() * 4) + "s";

  $("scene").appendChild(element);

  setTimeout(() => element.remove(), 9500);
}, 650);
