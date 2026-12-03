/* Mobile-only hero photos and scroll parallax; no changes to admin data. */
(() => {
  "use strict";
  const mobile = window.matchMedia("(max-width: 760px)");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const hero = document.getElementById("home");
  const track = document.getElementById("heroPromoTrack");
  if (!hero || !track) return;
  const photo = hero.querySelector("img.hero-ken-burns-photo");
  const pick = title => {
    const name = title.toLowerCase();
    // Kaza winter photograph by Sayan Nath, CC0 1.0 (Wikimedia Commons).
    if (name.includes("new year") && name.includes("spiti")) return ["https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Buddha_In_Mountains_%28Unsplash%29.jpg/480px-Buddha_In_Mountains_%28Unsplash%29.jpg","Buddha statue and snow-covered Himalayan mountains in Spiti Valley, Kaza",960,640];
    // Real Sangla snowfall photograph by UnpetitproleX, CC0 1.0 (Wikimedia Commons).
    if (name.includes("kinnaur") && name.includes("spiti")) return ["https://upload.wikimedia.org/wikipedia/commons/0/02/Apple_and_walnut_orchards_after_a_night_of_snowfall_in_Sangla_in_the_Kinnaur_district_of_the_northern_Indian_state_of_Himachal_Pradesh.webp","Snow-covered orchards and Himalayan mountains in Sangla, Kinnaur",960,640];
    if (name.includes("kinnaur") || name.includes("kalpa") || name.includes("sangla")) return ["/kinnaur.jpg","Kinnaur village and Himalayan mountains",1200,1600];
    if (name.includes("spiti") || name.includes("kaza")) return ["/spiti.jpg","Snow-covered Key Monastery in Spiti Valley",1350,1800];
    if (name.includes("narkanda")) return ["/narkanda.jpg","Snow-covered forest in Narkanda",1013,1800];
    if (name.includes("manali")) return ["/manali.jpg","Himalayan mountains near Manali",1440,1800];
    return ["/kinnaur.jpg","Himalayan mountains in Kinnaur",1200,1600];
  };
  function refreshCards() {
    if(document.documentElement.classList.contains("hoe-live-hero-pending"))return;
    for (const [index, card] of Array.from(track.querySelectorAll("section.mobile-next-departure")).entries()) {
      const title = card.querySelector("h2")?.textContent || card.getAttribute("aria-label") || "";
      const [src,alt,width,height] = pick(title);
      let img = card.querySelector("img.hoe-promo-thumb");
      // The live promotion renderer owns uploaded and curated photos. Never overwrite them.
      if (img?.dataset.customPhoto) continue;
      if (!img) {
        img = document.createElement("img");
        img.className = "hoe-promo-thumb";
        img.decoding = "async";
        img.loading = index >= (mobile.matches ? 1 : 3) ? "lazy" : "eager";
        card.prepend(img);
      }
      img.loading = index >= (mobile.matches ? 1 : 3) ? "lazy" : "eager";
      img.fetchPriority = index === 0 ? "high" : index < (mobile.matches ? 1 : 3) ? "auto" : "low";
      if (img.dataset.hoePhotoSource !== src) {
        img.dataset.hoePhotoSource = src;
        const local = /^\/(?:spiti|kinnaur|narkanda|manali)\.jpg$/.test(src);
        if(!local)img.removeAttribute("srcset");
        img.onerror = src.startsWith("https://upload.wikimedia.org/") ? () => {
          img.onerror = null;
          const isNewYearSpiti = title.toLowerCase().includes("new year") && title.toLowerCase().includes("spiti");
          img.src = isNewYearSpiti ? "/spiti.jpg" : "/kinnaur.jpg";
          img.alt = isNewYearSpiti ? "Snow-covered Key Monastery in Spiti Valley" : "Kinnaur village and Himalayan mountains";
          img.width = isNewYearSpiti ? 1350 : 1200;
          img.height = isNewYearSpiti ? 1800 : 1600;
        } : local ? () => {img.onerror=null;img.removeAttribute("srcset");} : null;
        if(local){const responsive=[480,720,960].map(w=>"/cdn-cgi/image/width="+w+",quality=65,format=auto,onerror=redirect"+src+" "+w+"w").join(", ");if(img.sizes!=="(max-width:760px) 92vw, 380px")img.sizes="(max-width:760px) 92vw, 380px";if(img.srcset!==responsive)img.srcset=responsive;}
        img.alt = alt;
        img.width = width;
        img.height = height;
        if (img.getAttribute("src") !== src) img.src = src;
      }
    }
  }
  let pending = false;
  function update() {
    pending = false;
    if (!photo) return;
    if (!mobile.matches) { photo.style.removeProperty("--hoe-hero-offset"); return; }
    if (reduced.matches) {
      photo.style.removeProperty("--hoe-hero-offset");
      return;
    }
    const rect = hero.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= window.innerHeight) return;
    const offset = Math.min(56, Math.max(0, -rect.top * 0.14));
    photo.style.setProperty("--hoe-hero-offset", offset.toFixed(1) + "px");
  }
  function schedule() {
    if (mobile.matches && !pending) { pending = true; requestAnimationFrame(update); }
  }
  function resize() { refreshCards(); if (mobile.matches) schedule(); else update(); }
  if ("MutationObserver" in window) new MutationObserver(refreshCards).observe(track,{childList:true});
  track.addEventListener("hoe:promotions-refreshed",refreshCards);
  refreshCards();
  update();
  // Avoid per-frame photo layout reads during vertical scrolling. Static photo remains unchanged.
  window.addEventListener("resize",resize,{passive:true});
  if (mobile.addEventListener) mobile.addEventListener("change",resize);
  if (reduced.addEventListener) reduced.addEventListener("change",schedule);
})();
