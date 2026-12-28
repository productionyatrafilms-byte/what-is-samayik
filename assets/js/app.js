const btnEn = document.querySelector(".english");
const btnHi = document.querySelector(".hindi");
const btnGu = document.querySelector(".gujrati");

const DEFAULT_LANG = "English";
const STORAGE_KEY = "selectedLanguage";
let translations = {};

// set active button
function setActiveButton(activeBtn) {
  [btnEn, btnHi, btnGu].forEach((btn) => btn.classList.remove("active"));
  if (activeBtn) activeBtn.classList.add("active");
}

// a slide too long for its box gets smaller text (in vw, so it keeps scaling with the window)
function fitSlides() {
  document.querySelectorAll(".content-swiper .swiper-slide").forEach((slide) => {
    slide.style.fontSize = "";
    const text = slide.firstElementChild;
    if (!text) return;

    let size = (parseFloat(getComputedStyle(slide).fontSize) / window.innerWidth) * 100;
    while (text.offsetHeight > slide.clientHeight && size > 0.9) {
      size -= 0.05;
      slide.style.fontSize = size + "vw";
    }
  });
}

// the web font changes line lengths, so measure again once it has arrived
document.fonts.ready.then(fitSlides);
document.fonts.addEventListener("loadingdone", fitSlides);

// apply language
function applyLanguage(lang) {
  const langData = translations[lang];
  if (!langData) return;

  document.documentElement.lang = lang;

  if (lang === "English") {
    document.body.setAttribute("data-lang", "en");
    setActiveButton(btnEn);
  } else if (lang === "Hindi") {
    document.body.setAttribute("data-lang", "hi");
    setActiveButton(btnHi);
  } else if (lang === "Gujarati") {
    document.body.setAttribute("data-lang", "gu");
    setActiveButton(btnGu);
  }

  document.querySelectorAll("[data-lang-key]").forEach((el) => {
    const key = el.getAttribute("data-lang-key");
    if (langData[key] !== undefined) {
      el.innerHTML = String(langData[key]).replace(/\n/g, "<br>");
    }
  });

  localStorage.setItem(STORAGE_KEY, lang);
  fitSlides();
}

// detect refresh
function isPageRefresh() {
  const navEntries = performance.getEntriesByType("navigation");
  if (navEntries.length > 0) {
    return navEntries[0].type === "reload";
  }
  return performance.navigation.type === 1;
}

// load language
window.addEventListener("DOMContentLoaded", () => {
  Promise.resolve(window.samayikData)
    .then((data) => {
      translations = data;

      let langToApply = DEFAULT_LANG;
      const savedLang = localStorage.getItem(STORAGE_KEY);

      if (isPageRefresh()) {
        // on refresh always reset to English
        langToApply = DEFAULT_LANG;
        localStorage.setItem(STORAGE_KEY, DEFAULT_LANG);
      } else {
        // on normal page load / navigation keep selected language
        langToApply = savedLang || DEFAULT_LANG;
      }

      applyLanguage(langToApply);
    })
    .catch((err) => console.error("Error loading translations:", err));
});

// button clicks
if (btnEn) {
  btnEn.addEventListener("click", () => applyLanguage("English"));
}
if (btnHi) {
  btnHi.addEventListener("click", () => applyLanguage("Hindi"));
}
if (btnGu) {
  btnGu.addEventListener("click", () => applyLanguage("Gujarati"));
}