/* From Uiverse.io by Gaurang7717 - https://uiverse.io/Gaurang7717/wonderful-cougar-73
MIT License, Copyright (c) Yaya12085 (Yaya Mohamed), Gaurang7717 (gaurang dumaniya) */
/* Shared public header and editorial theme; exclude private/admin pages and the reference. */
(()=>{'use strict';
const paths=new Set(["/","/live-departures/","/privacy-policy/","/blog/","/blog/winter-spiti-tour-2027/","/blog/is-spiti-open-in-winter-2027/","/blog/spiti-from-delhi-2027/","/blog/winter-vs-summer-spiti-2027/","/blog/spiti-valley-tour-cost-2027-guide/","/blog/spiti-8-day-itinerary-2027/","/spiti-valley-tours/","/winter-spiti-tours/","/kinnaur-tours/","/spiti-tour-from-chandigarh/","/narkanda-tours/","/blog/kinnaur-5-day-itinerary-2027/","/blog/best-time-visit-kinnaur-2027/","/blog/narkanda-winter-travel-guide-2027/","/blog/spiti-from-chandigarh-2027-road-trip/","/himachal-b2b-tour-operator/","/about-us/","/spiti-tour-from-across-india/","/spiti-valley-taxi-service/","/chandigarh-to-spiti-valley-taxi/","/delhi-to-spiti-valley-taxi/","/kaza-sightseeing-taxi/","/spiti-valley-hotels-homestays/","/kaza-hotels-homestays/","/tabo-hotels-homestays/","/kinnaur-hotels-homestays/","/spiti-valley-places-to-visit/","/kaza-places-to-visit/","/pin-valley-tour/","/chandratal-lake-trip/","/spiti-valley-private-tour/","/spiti-valley-family-tour/","/spiti-valley-couple-tour/","/spiti-valley-solo-trip/","/spiti-valley-budget-trip/","/summer-spiti-tour/","/best-time-to-visit-spiti-valley/","/sangla-holi-spiti-trip/","/spiti-tour-from-across-india/hi/","/spiti-tour-from-across-india/gu/","/spiti-tour-from-across-india/mr/","/spiti-tour-from-across-india/bn/","/spiti-tour-from-across-india/kn/","/spiti-tour-from-across-india/pa/","/spiti-tour-from-across-india/ta/","/spiti-tour-from-across-india/te/","/blog/spiti-group-tour-booking-checklist-2027/","/blog/winter-spiti-stay-checklist-2027/","/kinnaur-spiti-group-tour-december-2026/","/winter-spiti-expedition-december-2026/","/new-year-winter-spiti-group-tour-2026-2027/","/shimla-kinnaur-valley-5-day-tour/","/shimla-narkanda-jibhi-5-day-tour/","/spiti-kinnaur-valley-7-day-tour/","/winter-spiti-valley-8-day-tour/","/winter-spiti-valley-group-tour-12-dec-2026/","/january-winter-spiti-expedition-2-jan-2027/","/spiti-snow-season-tour-9-jan-2027/","/winter-spiti-valley-road-trip-16-jan-2027/","/kinnaur-spiti-winter-group-tour-23-jan-2027/","/spiti-valley-winter-expedition-30-jan-2027/","/spiti-tour-from-delhi/","/blog/kinnaur-to-spiti-nako-tabo-route/","/blog/spiti-valley-food-guide/","/blog/winter-spiti-packing-checklist/","/smart-travel-hub/","/tour-detail.html","/tour-detail","/itinerary.html","/itinerary","/packages/","/destinations/","/itineraries/","/cabs/","/hotels/","/gallery/","/contact/","/404.html"]);
const raw=location.pathname, path=raw.endsWith('/index.html')?raw.slice(0,-10):raw;
if(!paths.has(path)&&!paths.has(path+'/')&&rootPageExcluded())return;
function rootPageExcluded(){return /\/(?:admin[^/]*|calling-staff|staff-verify|research)(?:\.html)?\/?$/.test(path)||(!path.endsWith('/')&&!/\.html$/.test(path));}

/* Public footer; preserve legacy navigation and disclaimers, avoid duplicate mounting. */
function mountBusinessEmails(){
 if(!(paths.has(path)||paths.has(path+'/')||/^\/cabs\//.test(path)))return;
 const footer=document.querySelector('footer#siteFooter, footer.foot, footer.site-foot, body footer');
 if(!footer)return;
 if(footer.classList.contains('hoe-footer-ui-v1')){
  const oldDock=footer.querySelector('.hoe-footer-social:not(.hoe-dock-ready)');if(oldDock){oldDock.outerHTML="<div class=\"hoe-footer-social hoe-dock-ready\" role=\"group\" aria-label=\"Contact us\"><a href=\"tel:+919816929669\" aria-label=\"Call us\" title=\"Call us\"><svg aria-hidden=\"true\" focusable=\"false\" class=\"hoe-dock-svg\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"white\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72l.75 3.29a2 2 0 0 1-.57 2.11L8.02 10.4a16 16 0 0 0 5.58 5.58l1.28-1.27a2 2 0 0 1 2.11-.57l3.29.75A2 2 0 0 1 22 16.92z\"/></svg></a><a href=\"https://wa.me/919816929669\" aria-label=\"WhatsApp\" title=\"WhatsApp\"><svg aria-hidden=\"true\" focusable=\"false\" class=\"hoe-dock-svg\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"white\"><path d=\"M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.02-1.04 2.49 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.27.49 1.7.63.72.23 1.38.2 1.9.12.58-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35z\"/><path d=\"M12.04 2a9.94 9.94 0 0 0-8.6 14.93L2 22l5.19-1.36A9.99 9.99 0 1 0 12.04 2zm0 18.1a8.24 8.24 0 0 1-4.2-1.15l-.3-.18-3.08.81.82-3-.2-.31a8.21 8.21 0 1 1 6.96 3.83z\"/></svg></a><a href=\"https://www.instagram.com/kxnwxrvineet/\" rel=\"noopener noreferrer\" aria-label=\"Instagram\" title=\"Instagram\"><svg aria-hidden=\"true\" focusable=\"false\" class=\"hoe-dock-svg\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"white\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.5\" cy=\"6.5\" r=\".8\" fill=\"white\" stroke=\"none\"/></svg></a></div>";}
  const dockCss=document.querySelector('link[href*="/hoe-footer-ui-20261217.css"]');if(dockCss){if(!dockCss.href.endsWith('?v=compact-20261218'))dockCss.href='/hoe-footer-ui-20261217.css?v=compact-20261218';}else{const css=document.createElement('link');css.rel='stylesheet';css.href='/hoe-footer-ui-20261217.css?v=compact-20261218';document.head.append(css);}
  footer.querySelectorAll('.hoe-business-emails').forEach(el=>el.remove());
  const logo=footer.querySelector('.hoe-footer-brand img');if(logo)logo.setAttribute('src','/favicon.png');
  return;
 }
 if(!document.querySelector('link[href*="/hoe-footer-ui-20261217.css"]')){const css=document.createElement('link');css.rel='stylesheet';css.href='/hoe-footer-ui-20261217.css?v=compact-20261218';document.head.append(css);}
 footer.querySelectorAll('.hoe-business-emails').forEach(el=>el.remove());
 const legacy=document.createElement('div');legacy.className='hoe-footer-existing';
 while(footer.firstChild)legacy.append(footer.firstChild);
 const shell=document.createElement('div');shell.className='hoe-footer-shell';shell.insertAdjacentHTML('beforeend',"<div class=\"hoe-footer-top\"><div class=\"hoe-footer-brand-col\"><a class=\"hoe-footer-brand\" href=\"/\" aria-label=\"Himalayan Odyssey Expedition home\"><img src=\"/favicon.png\" width=\"54\" height=\"54\" loading=\"lazy\" alt=\"\"><strong>HIMALAYAN ODYSSEY EXPEDITION</strong></a><p class=\"hoe-footer-copy\">Local Himalayan travel specialists.<br>Narkanda, Himachal Pradesh 171213, India</p><div class=\"hoe-footer-social hoe-dock-ready\" role=\"group\" aria-label=\"Contact us\"><a href=\"tel:+919816929669\" aria-label=\"Call us\" title=\"Call us\"><svg aria-hidden=\"true\" focusable=\"false\" class=\"hoe-dock-svg\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"white\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72l.75 3.29a2 2 0 0 1-.57 2.11L8.02 10.4a16 16 0 0 0 5.58 5.58l1.28-1.27a2 2 0 0 1 2.11-.57l3.29.75A2 2 0 0 1 22 16.92z\"/></svg></a><a href=\"https://wa.me/919816929669\" aria-label=\"WhatsApp\" title=\"WhatsApp\"><svg aria-hidden=\"true\" focusable=\"false\" class=\"hoe-dock-svg\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"white\"><path d=\"M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.02-1.04 2.49 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.27.49 1.7.63.72.23 1.38.2 1.9.12.58-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35z\"/><path d=\"M12.04 2a9.94 9.94 0 0 0-8.6 14.93L2 22l5.19-1.36A9.99 9.99 0 1 0 12.04 2zm0 18.1a8.24 8.24 0 0 1-4.2-1.15l-.3-.18-3.08.81.82-3-.2-.31a8.21 8.21 0 1 1 6.96 3.83z\"/></svg></a><a href=\"https://www.instagram.com/kxnwxrvineet/\" rel=\"noopener noreferrer\" aria-label=\"Instagram\" title=\"Instagram\"><svg aria-hidden=\"true\" focusable=\"false\" class=\"hoe-dock-svg\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"white\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.5\" cy=\"6.5\" r=\".8\" fill=\"white\" stroke=\"none\"/></svg></a></div></div><div><h2 class=\"hoe-footer-title\">Explore</h2><nav class=\"hoe-footer-nav\" aria-label=\"Popular journeys\"><a href=\"/spiti-valley-tours/\">Spiti Valley</a><a href=\"/winter-spiti-tours/\">Winter Spiti</a><a href=\"/kinnaur-tours/\">Kinnaur</a><a href=\"/narkanda-tours/\">Narkanda</a><a href=\"/live-departures/\">Live departures</a><a href=\"/spiti-valley-taxi-service/\">Cab services</a><a href=\"/about-us/\">About &amp; contact</a></nav></div><div class=\"hoe-footer-mail-col\"><h2 class=\"hoe-footer-title\">Business email</h2><div class=\"hoe-footer-emails\" aria-label=\"Business email contacts\"><a class=\"hoe-footer-email\" href=\"mailto:info@himalayanexpedition.co.in\"><span class=\"hoe-footer-icon\" aria-hidden=\"true\">✉</span><span><small>General enquiries</small><strong>info@himalayanexpedition.co.in</strong></span></a><a class=\"hoe-footer-email\" href=\"mailto:bookings@himalayanexpedition.co.in\"><span class=\"hoe-footer-icon\" aria-hidden=\"true\">✉</span><span><small>Tour bookings</small><strong>bookings@himalayanexpedition.co.in</strong></span></a><a class=\"hoe-footer-email\" href=\"mailto:support@himalayanexpedition.co.in\"><span class=\"hoe-footer-icon\" aria-hidden=\"true\">✉</span><span><small>Customer support</small><strong>support@himalayanexpedition.co.in</strong></span></a><a class=\"hoe-footer-email\" href=\"mailto:b2b@himalayanexpedition.co.in\"><span class=\"hoe-footer-icon\" aria-hidden=\"true\">✉</span><span><small>B2B partnerships</small><strong>b2b@himalayanexpedition.co.in</strong></span></a></div></div></div>");shell.append(legacy);shell.insertAdjacentHTML('beforeend',"<div class=\"hoe-footer-bottom\"><span>© 2026 Himalayan Odyssey Expedition. All rights reserved.</span><a href=\"/privacy-policy/\">Privacy Policy</a></div>");footer.classList.add('hoe-footer-ui-v1');footer.append(shell);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountBusinessEmails,{once:true});else mountBusinessEmails();

function mountContact(){
 if(!document.body||document.getElementById('hoe-whatsapp-contact-v1'))return;
 const existing=document.querySelector('a.hoe-floating-whatsapp[href],.mobile-app-dock a[data-dock="whatsapp"],.desktop-app-dock a[data-dock="whatsapp"]');
 let url='https://wa.me/919816929669?text='+encodeURIComponent('Hello Himalayan Odyssey Expedition, I would like to plan a Himalayan trip.');
 if(existing){try{const u=new URL(existing.href);if(u.protocol==='https:'&&u.hostname==='wa.me'&&u.pathname==='/919816929669')url=u.href}catch(_){}}
 const style=document.createElement('style');style.id='hoe-whatsapp-contact-style-v1';style.textContent="/* From Uiverse.io by Gaurang7717 - https://uiverse.io/Gaurang7717/wonderful-cougar-73\nMIT License, Copyright (c) Yaya12085 (Yaya Mohamed), Gaurang7717 (gaurang dumaniya) */\n/* A single accessible contact action; no other bottom navigation. */\nhtml.hoe-contact-ready body :is(#hoe-mobile-dock-host,.mobile-app-dock,.desktop-app-dock,#dockMenuPopup,.dock-menu-popup,#footerContactBar,.footer-contact-bar,nav.quick-nav-bar,nav.quick-nav,.hoe-mobile-utility-nav,.hoe-floating-whatsapp,.floating-whatsapp){display:none!important;visibility:hidden!important;pointer-events:none!important}\nhtml.hoe-contact-ready body{padding-bottom:calc(74px + env(safe-area-inset-bottom,0px))!important;scroll-padding-bottom:calc(74px + env(safe-area-inset-bottom,0px))!important}\nhtml.hoe-contact-ready{scroll-padding-bottom:calc(74px + env(safe-area-inset-bottom,0px))!important}\nhtml.hoe-contact-ready body>#hoe-whatsapp-contact-v1{position:fixed!important;inset:auto max(12px,env(safe-area-inset-right,0px)) calc(12px + env(safe-area-inset-bottom,0px)) auto!important;z-index:1700!important;width:45px!important;height:45px!important;max-width:calc(100vw - 24px)!important;margin:0!important;padding:0!important;box-sizing:border-box!important;display:block!important;background:transparent!important;border:0!important;border-radius:50%!important;box-shadow:none!important;transform:none!important;translate:none!important;animation:none!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important;backdrop-filter:none!important;transition:width .3s,border-radius .3s!important}\nhtml.hoe-contact-ready body>#hoe-whatsapp-contact-v1>a{position:relative!important;display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:0!important;box-sizing:border-box!important;width:100%!important;height:100%!important;min-height:44px!important;margin:0!important;padding:0!important;background:#00d757!important;background-image:none!important;border:0!important;border-radius:inherit!important;color:white!important;-webkit-text-fill-color:white!important;font:600 16px/1.2 system-ui,-apple-system,Arial,sans-serif!important;letter-spacing:0!important;text-decoration:none!important;white-space:nowrap!important;text-shadow:none!important;box-shadow:2px 2px 10px rgba(0,0,0,.199)!important;touch-action:manipulation!important;cursor:pointer!important;overflow:hidden!important;transition:transform .3s!important}\nhtml.hoe-contact-ready body>#hoe-whatsapp-contact-v1>a::before,html.hoe-contact-ready body>#hoe-whatsapp-contact-v1>a::after{content:none!important;display:none!important}\nhtml.hoe-contact-ready body>#hoe-whatsapp-contact-v1 .hoe-contact-icon{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;height:100%!important;flex:0 0 auto!important;background:transparent!important;padding:0!important;box-sizing:border-box!important;transition:width .3s,padding .3s!important}\nhtml.hoe-contact-ready body>#hoe-whatsapp-contact-v1 svg{display:block!important;width:25px!important;height:25px!important;flex:none!important;fill:white!important;stroke:none!important;filter:none!important}\nhtml.hoe-contact-ready body>#hoe-whatsapp-contact-v1 svg path{fill:white!important;stroke:none!important}\nhtml.hoe-contact-ready body>#hoe-whatsapp-contact-v1 .hoe-contact-label{position:absolute!important;right:0!important;width:0!important;opacity:0!important;overflow:hidden!important;color:white!important;-webkit-text-fill-color:white!important;font-size:1.2em!important;font-weight:600!important;white-space:nowrap!important;padding:0!important;box-sizing:border-box!important;transition:width .3s,opacity .3s,padding .3s!important}\nhtml.hoe-contact-ready body>#hoe-whatsapp-contact-v1:has(>a:focus-visible){width:150px!important;border-radius:40px!important}\nhtml.hoe-contact-ready body>#hoe-whatsapp-contact-v1:has(>a:focus-visible) .hoe-contact-icon{width:30%!important;padding-left:10px!important}\nhtml.hoe-contact-ready body>#hoe-whatsapp-contact-v1:has(>a:focus-visible) .hoe-contact-label{opacity:1!important;width:70%!important;padding-right:10px!important}\n@media(hover:hover) and (pointer:fine){\nhtml.hoe-contact-ready body>#hoe-whatsapp-contact-v1:hover{width:150px!important;border-radius:40px!important}\nhtml.hoe-contact-ready body>#hoe-whatsapp-contact-v1:hover .hoe-contact-icon{width:30%!important;padding-left:10px!important}\nhtml.hoe-contact-ready body>#hoe-whatsapp-contact-v1:hover .hoe-contact-label{opacity:1!important;width:70%!important;padding-right:10px!important}\n}\nhtml.hoe-contact-ready body>#hoe-whatsapp-contact-v1>a:active{transform:translate(2px,2px)!important}\nhtml.hoe-contact-ready body>#hoe-whatsapp-contact-v1>a:focus-visible{outline:2px solid #14283e!important;outline-offset:3px!important}\n@media(min-width:761px){html.hoe-contact-ready body>#hoe-whatsapp-contact-v1{inset:auto 18px 18px auto!important}}\n@media(max-width:760px){html.hoe-contact-ready body:has(.mobile-bar){padding-bottom:calc(141px + env(safe-area-inset-bottom,0px))!important}html.hoe-contact-ready body .mobile-bar{bottom:calc(69px + env(safe-area-inset-bottom,0px))!important}}\nhtml.hoe-contact-ready body:has(dialog[open])>#hoe-whatsapp-contact-v1{visibility:hidden!important;pointer-events:none!important}\n@media(prefers-reduced-motion:reduce){html.hoe-contact-ready body>#hoe-whatsapp-contact-v1,html.hoe-contact-ready body>#hoe-whatsapp-contact-v1 *{transition:none!important}}\n@media print{html.hoe-contact-ready body>#hoe-whatsapp-contact-v1{display:none!important}}\n";document.head.appendChild(style);
 const wrap=document.createElement('aside');wrap.id='hoe-whatsapp-contact-v1';wrap.setAttribute('aria-label','Travel contact');
 const link=document.createElement('a');link.href=url;link.setAttribute('aria-label','Contact Himalayan Odyssey Expedition on WhatsApp');
 link.innerHTML="<span class=\"hoe-contact-icon\" aria-hidden=\"true\"><svg viewBox=\"0 0 16 16\" focusable=\"false\"><path d=\"M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z\"></path></svg></span><span class=\"hoe-contact-label\" aria-hidden=\"true\">WhatsApp</span>";
 wrap.append(link);document.body.append(wrap);document.documentElement.classList.add('hoe-contact-ready');
 document.querySelectorAll('#hoe-mobile-dock-host,.mobile-app-dock,.desktop-app-dock,#dockMenuPopup,.dock-menu-popup,#footerContactBar,.footer-contact-bar,nav.quick-nav-bar,nav.quick-nav').forEach(el=>el.remove());
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountContact,{once:true});else mountContact();

if(path!=='/'){
 const html=document.documentElement;html.classList.add('hoe-compact-inner-search');
 if(!html.hasAttribute('data-hoe-first-render')&&!document.getElementById('hoe-compact-inner-search-v2')){
 const compact=document.createElement('style');compact.id='hoe-compact-inner-search-v2';compact.textContent="@layer hoeCompactInnerSearch{\nhtml.hoe-compact-inner-search body #winter-pilot-header .wp-top{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,240px) auto!important;align-items:center!important;gap:10px!important;padding:7px 18px!important}\nhtml.hoe-compact-inner-search body #winter-pilot-header .wp-search-open{box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:7px!important;width:100%!important;max-width:240px!important;min-width:0!important;height:40px!important;min-height:40px!important;max-height:40px!important;padding:0 10px!important;margin:0!important;border:1px solid #d8cbb5!important;border-radius:7px!important;background:#f2ebdc!important;background-image:none!important;color:#14283e!important;box-shadow:none!important;text-shadow:none!important;font:500 13px/1.25 system-ui,sans-serif!important}\nhtml.hoe-compact-inner-search body #winter-pilot-header .wp-search-open span{font:600 12px/1.25 system-ui,sans-serif!important;color:#354759!important;-webkit-text-fill-color:#354759!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;min-width:0!important}\nhtml.hoe-compact-inner-search body #winter-pilot-header .wp-search-open svg{width:17px!important;height:17px!important;flex:0 0 17px!important;stroke:#9a4215!important}\nhtml.hoe-compact-inner-search body #winter-pilot-header .wp-search-open::before,html.hoe-compact-inner-search body #winter-pilot-header .wp-search-open::after{content:none!important;display:none!important}\n@media(max-width:760px){\nhtml.hoe-compact-inner-search body #winter-pilot-header .wp-top{grid-template-columns:minmax(0,1fr) minmax(0,100px) auto!important;grid-template-rows:auto!important;gap:6px!important;padding:6px 10px!important}\nhtml.hoe-compact-inner-search body #winter-pilot-header .wp-wordmark{grid-column:1!important;grid-row:1!important;min-width:0!important;max-width:100%!important;width:auto!important;font-size:clamp(14px,4.45vw,21px)!important;letter-spacing:-.6px!important;line-height:1.05!important;white-space:normal!important}\nhtml.hoe-compact-inner-search body #winter-pilot-header .wp-wordmark small{font-size:8px!important;letter-spacing:.17em!important;margin-top:3px!important}\nhtml.hoe-compact-inner-search body #winter-pilot-header .wp-search-open{grid-column:2!important;grid-row:1!important;width:100%!important;max-width:100px!important;height:44px!important;min-height:44px!important;max-height:44px!important;padding:0 8px!important;gap:5px!important}\nhtml.hoe-compact-inner-search body #winter-pilot-header .wp-actions{grid-column:3!important;grid-row:1!important;gap:0!important}\nhtml.hoe-compact-inner-search body #winter-pilot-header .wp-contact{display:none!important}\nhtml.hoe-compact-inner-search body #winter-pilot-header .wp-menu summary{box-sizing:border-box!important;width:44px!important;min-width:44px!important;height:44px!important;min-height:44px!important;padding:6px!important}\nhtml.hoe-compact-inner-search body #winter-pilot-header .wp-dest-nav{padding-block:3px 5px!important}\n}\n@media(max-width:350px){html.hoe-compact-inner-search body #winter-pilot-header .wp-top{grid-template-columns:minmax(0,1fr) 84px 44px!important;gap:5px!important;padding-inline:8px!important}}\n}";document.head.prepend(compact);}
 const compactLabel=()=>{const button=document.querySelector('#winter-pilot-header .wp-search-open');if(!button)return false;const label=button.querySelector('span');if(label)label.textContent='Search';button.setAttribute('aria-label','Search destinations and trips');return true;};
 const watchCompact=()=>{if(compactLabel()||!document.body)return;const watcher=new MutationObserver(()=>{if(compactLabel())watcher.disconnect();});watcher.observe(document.body,{childList:true,subtree:true});setTimeout(()=>watcher.disconnect(),10000);};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watchCompact,{once:true});else watchCompact();
}
if(path==='/blog/winter-spiti-tour-2027/'||document.documentElement.id==='winter-editorial')return;
if(window.HOEEditorialThemeLoaded)return;window.HOEEditorialThemeLoaded=true;
const root=document.documentElement;root.classList.add('hoe-editorial-guest');
if(!document.querySelector('link[href*="/hoe-editorial-guest-v1.css"]')){const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='/hoe-editorial-guest-v1.css?v=first-paint-20261202';document.head.appendChild(sheet);}
if(!document.querySelector('link[href*="family=Nunito"]')){const font=document.createElement('link');font.rel='stylesheet';font.href='https://fonts.googleapis.com/css2?family=Nunito:wght@700;800;900&display=swap';document.head.appendChild(font);}
const destinationRoutes=Object.freeze({"Explore":"/#top","Fixed Group Departures":"/group-departures/","Live Departures":"/live-departures/","Spiti Valley":"/#heroPromoCarousel","Kinnaur":"/#kinnaur-tour-packages-home","Shimla":"/#shimla-tour-packages-home","Manali":"/#manali-tour-packages-home","Narkanda":"/#narkanda-tour-packages-home"});/* Animated slider menu — adapted from Uiverse.io by vinodjangid07. */
function syncSliderMenuButton(header){
 const toggle=header.querySelector(".wp-menu > summary");
 if(!toggle)return;
 if(!toggle.querySelector(".hoe-menu-slider-icon")){
   const icon=document.createElement("span");icon.className="hoe-menu-slider-icon";icon.setAttribute("aria-hidden","true");
   for(let i=1;i<=2;i++){const bar=document.createElement("span");bar.className="hoe-menu-slider-bar hoe-menu-slider-bar"+i;icon.append(bar);}
   toggle.replaceChildren(icon);
 }
 toggle.classList.add("hoe-slider-menu-toggle");
 for(const [key,value] of Object.entries({display:"flex","align-items":"center","justify-content":"center",width:"45px",height:"45px","min-width":"45px","min-height":"45px","box-sizing":"border-box",padding:"0","border-radius":"10px",background:"#14283e",border:"1px solid #d8cbb5","box-shadow":"0 0 0 2px #f2ebdc",cursor:"pointer"}))toggle.style.setProperty(key,value,"important");
 if(document.getElementById("hoe-slider-menu-style"))return;
 const style=document.createElement("style");style.id="hoe-slider-menu-style";
 style.textContent=`
 html body #winter-pilot-header#winter-pilot-header .wp-menu > summary.hoe-slider-menu-toggle{list-style:none!important;transition:transform .18s ease,box-shadow .2s ease!important;flex-shrink:0}
 html body #winter-pilot-header .wp-menu > summary.hoe-slider-menu-toggle::-webkit-details-marker{display:none!important}
 html body #winter-pilot-header .wp-menu > summary.hoe-slider-menu-toggle::marker{content:""}
 html body #winter-pilot-header .wp-menu > summary.hoe-slider-menu-toggle:focus-visible{outline:2px solid #f28b45!important;outline-offset:3px!important}
 html body #winter-pilot-header .wp-menu > summary.hoe-slider-menu-toggle:active{transform:scale(.94)!important}
 html body #winter-pilot-header#winter-pilot-header .hoe-menu-slider-icon{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:6px!important;width:24px!important;height:24px!important;flex:none!important;pointer-events:none!important}
 html body #winter-pilot-header#winter-pilot-header .hoe-menu-slider-icon > .hoe-menu-slider-bar{display:block!important;position:relative!important;width:22px!important;height:2px!important;min-height:2px!important;flex:none!important;margin:0!important;padding:0!important;border-radius:2px!important;background:#f2ebdc!important;box-shadow:none!important}
 html body #winter-pilot-header#winter-pilot-header .hoe-menu-slider-bar::before{content:""!important;position:absolute!important;top:50%!important;left:calc(50% - 4px)!important;box-sizing:border-box!important;width:8px!important;height:8px!important;border-radius:50%!important;background:#f28b45!important;border:2px solid #fcf7ee!important;box-shadow:0 0 4px #f28b4560!important;transition:transform .3s ease!important}
 html body #winter-pilot-header .hoe-menu-slider-bar1::before{transform:translate(-4px,-50%)}
 html body #winter-pilot-header .hoe-menu-slider-bar2::before{transform:translate(4px,-50%)}
 html body #winter-pilot-header .wp-menu[open] .hoe-menu-slider-bar1::before,html body #winter-pilot-header summary.hoe-slider-menu-toggle:focus-visible .hoe-menu-slider-bar1::before{transform:translate(4px,-50%)}
 html body #winter-pilot-header .wp-menu[open] .hoe-menu-slider-bar2::before,html body #winter-pilot-header summary.hoe-slider-menu-toggle:focus-visible .hoe-menu-slider-bar2::before{transform:translate(-4px,-50%)}
 @media(hover:hover){html body #winter-pilot-header summary.hoe-slider-menu-toggle:hover .hoe-menu-slider-bar1::before{transform:translate(4px,-50%)}html body #winter-pilot-header summary.hoe-slider-menu-toggle:hover .hoe-menu-slider-bar2::before{transform:translate(-4px,-50%)}}
 @media(prefers-reduced-motion:reduce){html body #winter-pilot-header .hoe-slider-menu-toggle,html body #winter-pilot-header .hoe-menu-slider-bar::before{transition:none!important}}
 `;
 document.head.append(style);
}
function syncMenuIcons(header){if(!header)return;syncSliderMenuButton(header);const nav=header.querySelector(".wp-menu nav");if(!nav)return;const icons={"/":"<path d=\"m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z\"/>","/#packages":"<rect x=\"4\" y=\"7\" width=\"16\" height=\"14\" rx=\"2\"/><path d=\"M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M4 13h16m-11-2v4m6-4v4\"/>","/blog/":"<path d=\"M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1zm0 0v15\"/>","/#cabs":"<path d=\"m5 10 2-5h10l2 5M5 17H3v-5l2-2h14l2 2v5h-2m-14 0h14M5 17v3m14-3v3M7 13h1m8 0h1\"/>","/#gallery":"<path d=\"M3 5v15m18-8v8M3 17h18M3 12h18v5M7 12V8h5v4m0 0V8h5a4 4 0 0 1 4 4\"/>","/smart-travel-hub/":"<rect x=\"4\" y=\"5\" width=\"16\" height=\"16\" rx=\"2\"/><path d=\"M8 3v4m8-4v4M4 10h16m-12 5 2 2 5-5\"/>","/about-us/":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v5m0-8h.01\"/>","https://wa.me/919816929669":"<path d=\"M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.4-4.7A8.5 8.5 0 1 1 20.5 11.6Z\"/><path d=\"M8.6 8c-.6.5-.8 1.2-.3 2.2 1 2.1 2.5 3.6 4.6 4.6.9.4 1.7.3 2.2-.3l.6-.9-2.2-1.2-.8.8c-1.3-.6-2.2-1.5-2.8-2.8l.8-.8L9.5 7.4Z\"/>"};for(const a of nav.querySelectorAll("a[href]")){const drawing=icons[a.getAttribute("href")];if(!drawing||a.querySelector(".wp-menu-icon"))continue;const icon=document.createElementNS("http://www.w3.org/2000/svg","svg");for(const [k,v] of Object.entries({"class":"wp-menu-icon","aria-hidden":"true","focusable":"false","viewBox":"0 0 24 24","fill":"none","stroke":"currentColor","stroke-width":"2.25","stroke-linecap":"round","stroke-linejoin":"round"}))icon.setAttribute(k,v);icon.innerHTML=drawing;a.prepend(icon);}if(!document.getElementById("hoe-menu-icon-style")){const s=document.createElement("style");s.id="hoe-menu-icon-style";s.textContent="/* Shared hamburger menu icons: compact, accessible, and consistent with destination navigation. */\nhtml body #winter-pilot-header .wp-menu nav a{display:flex!important;align-items:center!important;gap:11px!important;min-height:44px;box-sizing:border-box;line-height:1.35}\nhtml body #winter-pilot-header .wp-menu nav a>.wp-menu-icon{display:block!important;flex:0 0 20px!important;width:20px!important;height:20px!important;color:#14283e!important;stroke:currentColor!important;fill:none!important;pointer-events:none}\nhtml body #winter-pilot-header .wp-menu nav{min-width:min(218px,calc(100vw - 28px));max-width:calc(100vw - 28px);max-height:calc(100dvh - 100px);overflow-y:auto}\n";document.head.appendChild(s);}}
function syncDestinationLinks(header){if(!header)return;syncMenuIcons(header);const nav=header.querySelector("nav.wp-dest-nav");if(nav&&!Array.from(nav.querySelectorAll("a")).some(a=>a.querySelector("span")?.textContent.trim()==="Live Departures")){const a=document.createElement("a");a.href="/live-departures/";a.setAttribute("aria-label","Live Departures");a.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 11h18m-13 4h2m4 0h2"/></svg><span>Live Departures</span>';const fixed=Array.from(nav.querySelectorAll("a")).find(n=>n.querySelector("span")?.textContent.trim()==="Fixed Group Departures"||n.querySelector("span")?.textContent.trim()==="Winter Spiti");if(fixed)fixed.after(a);else nav.append(a);} for(const a of header.querySelectorAll("nav.wp-dest-nav > a")){const label=a.querySelector("span");if(label?.textContent.trim()==="Winter Spiti"){label.textContent="Fixed Group Departures";a.querySelector("path")?.setAttribute("d","M3 5h18v16H3z M7 2v6 M17 2v6 M3 11h18");}const name=label?.textContent.trim();if(Object.hasOwn(destinationRoutes,name))a.setAttribute("href",destinationRoutes[name]);if(name==="Live Departures"&&path==="/live-departures/")a.setAttribute("aria-current","page");if(name==="Fixed Group Departures"){a.setAttribute("aria-label","Fixed Group Departures");if(location.pathname==="/group-departures/")a.setAttribute("aria-current","page");}}}
function mount(){if(!document.body)return;const existingHeader=document.getElementById('winter-pilot-header');syncDestinationLinks(existingHeader);if(existingHeader&&!root.hasAttribute('data-hoe-first-render')){const nav=existingHeader.querySelector('nav.wp-dest-nav');if(nav){const template=document.createElement('template');template.innerHTML="<nav class=\"wp-dest-nav\" aria-label=\"Explore destinations\"><a href=\"/#top\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z\"/><circle cx=\"12\" cy=\"10\" r=\"2.5\"/></svg><span>Explore</span></a><a href=\"/group-departures/\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 5h18v16H3z M7 2v6 M17 2v6 M3 11h18\"/></svg><span>Fixed Group Departures</span></a><a href=\"/#heroPromoCarousel\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m2 19 7-13 5 8 3-5 5 10H2ZM6 12l3 2 3-2\"/></svg><span>Spiti Valley</span></a><a href=\"/#kinnaur-tour-packages-home\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg><span>Kinnaur</span></a><a data-hoe-added-destination=\"shimla\" href=\"/#shimla-tour-packages-home\" aria-label=\"Shimla tour packages\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" focusable=\"false\"><path d=\"M2 20 9 7l5 8 3-5 5 10H2Z M6 20v-4l3-2 3 2v4 M8 9l1 2 2-1\"/></svg><span>Shimla</span></a><a data-hoe-added-destination=\"manali\" href=\"/#manali-tour-packages-home\" aria-label=\"Manali tour packages\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" focusable=\"false\"><path d=\"M2 20 9 5l5 9 4-7 4 13H2Z M6 11l3 2 3-2 M16 11l2 2 2-2\"/></svg><span>Manali</span></a><a data-hoe-added-destination=\"narkanda\" href=\"/#narkanda-tour-packages-home\" aria-label=\"Narkanda tour packages\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" focusable=\"false\"><path d=\"M2 20 9 7l7 13H2Z M6 12l3 2 2-2 M19 20V7 M16 13l3-6 3 6 M16 17l3-5 3 5\"/></svg><span>Narkanda</span></a><a href=\"/new-year-winter-spiti-group-tour-2026-2027/\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M7 2v6M17 2v6M3 11h18\"/></svg><span>New Year Trips</span></a><a href=\"/blog/\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 6c-3-3-6-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-4-1-7-1-10 2v15\"/></svg><span>Travel Journal</span></a></nav>";nav.replaceChildren(...template.content.firstElementChild.children);syncDestinationLinks(existingHeader);}root.classList.add('hoe-editorial-header-ready');return;}if(!existingHeader){const holder=document.createElement('template');holder.innerHTML="<div id=\"winter-pilot-header\" role=\"banner\"><div class=\"wp-top\"><a class=\"wp-wordmark\" href=\"/\" aria-label=\"Himalayan Odyssey Expedition home\">Himalayan <span>Odyssey</span><small>EXPEDITION</small></a><button type=\"button\" class=\"wp-search-open\" aria-haspopup=\"dialog\" aria-controls=\"winter-search-dialog\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"10.5\" cy=\"10.5\" r=\"6.5\"/><path d=\"m16 16 4 4\"/></svg><span>Search destinations and trips…</span></button><div class=\"wp-actions\"><a class=\"wp-contact\" href=\"https://wa.me/919816929669\">Enquire</a><details class=\"wp-menu\"><summary aria-label=\"Navigation menu\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 6h16M4 12h16M4 18h16\"/></svg></summary><nav aria-label=\"More navigation\"><a href=\"/\">Home</a><a href=\"/#packages\">Travel Packages</a><a href=\"/blog/\">Travel Journal</a><a href=\"/#cabs\">Cabs &amp; Vehicles</a><a href=\"/#gallery\">Hotels &amp; Homestays</a><a href=\"/smart-travel-hub/\">Travel Planner</a><a href=\"/about-us/\">About us</a><a href=\"https://wa.me/919816929669\">WhatsApp</a></nav></details></div></div><nav class=\"wp-dest-nav\" aria-label=\"Explore destinations\"><a href=\"/#top\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z\"/><circle cx=\"12\" cy=\"10\" r=\"2.5\"/></svg><span>Explore</span></a><a href=\"/group-departures/\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 5h18v16H3z M7 2v6 M17 2v6 M3 11h18\"/></svg><span>Fixed Group Departures</span></a><a href=\"/#heroPromoCarousel\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m2 19 7-13 5 8 3-5 5 10H2ZM6 12l3 2 3-2\"/></svg><span>Spiti Valley</span></a><a href=\"/#kinnaur-tour-packages-home\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg><span>Kinnaur</span></a><a data-hoe-added-destination=\"shimla\" href=\"/#shimla-tour-packages-home\" aria-label=\"Shimla tour packages\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" focusable=\"false\"><path d=\"M2 20 9 7l5 8 3-5 5 10H2Z M6 20v-4l3-2 3 2v4 M8 9l1 2 2-1\"/></svg><span>Shimla</span></a><a data-hoe-added-destination=\"manali\" href=\"/#manali-tour-packages-home\" aria-label=\"Manali tour packages\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" focusable=\"false\"><path d=\"M2 20 9 5l5 9 4-7 4 13H2Z M6 11l3 2 3-2 M16 11l2 2 2-2\"/></svg><span>Manali</span></a><a data-hoe-added-destination=\"narkanda\" href=\"/#narkanda-tour-packages-home\" aria-label=\"Narkanda tour packages\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" focusable=\"false\"><path d=\"M2 20 9 7l7 13H2Z M6 12l3 2 2-2 M19 20V7 M16 13l3-6 3 6 M16 17l3-5 3 5\"/></svg><span>Narkanda</span></a><a href=\"/new-year-winter-spiti-group-tour-2026-2027/\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M7 2v6M17 2v6M3 11h18\"/></svg><span>New Year Trips</span></a><a href=\"/blog/\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 6c-3-3-6-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-4-1-7-1-10 2v15\"/></svg><span>Travel Journal</span></a></nav></div>\n<dialog id=\"winter-search-dialog\" aria-labelledby=\"wp-dialog-title\"><div class=\"wp-dialog-top\"><h2 id=\"wp-dialog-title\">Find your next trip</h2><button type=\"button\" class=\"wp-close\" aria-label=\"Close search\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m6 6 12 12M18 6 6 18\"/></svg></button></div><label class=\"wp-input-wrap\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"10.5\" cy=\"10.5\" r=\"6.5\"/><path d=\"m16 16 4 4\"/></svg><input id=\"wp-query\" type=\"search\" placeholder=\"Spiti, Kinnaur, a trip name…\" autocomplete=\"off\" aria-label=\"Search destinations and trips\"></label><section><h3>Popular destinations</h3><div class=\"wp-chips\"><button type=\"button\" data-query=\"Winter Spiti\" aria-pressed=\"false\">Winter Spiti</button><button type=\"button\" data-query=\"Spiti Valley\" aria-pressed=\"false\">Spiti Valley</button><button type=\"button\" data-query=\"Kinnaur\" aria-pressed=\"false\">Kinnaur</button><button type=\"button\" data-query=\"New Year\" aria-pressed=\"false\">New Year</button><button type=\"button\" data-query=\"Delhi\" aria-pressed=\"false\">Delhi</button><button type=\"button\" data-query=\"Chandigarh\" aria-pressed=\"false\">Chandigarh</button><button type=\"button\" data-query=\"Solo\" aria-pressed=\"false\">Solo</button><button type=\"button\" data-query=\"Private\" aria-pressed=\"false\">Private</button></div></section><section><h3 id=\"wp-result-title\">Popular trips</h3><div id=\"wp-results\"><a class=\"wp-result\" data-search=\"Winter Spiti Expedition 8 days · Narkanda, Sangla, Tabo, Kaza, Kalpa, Shimla spiti valley winter january february march 2027 delhi chandigarh group\" href=\"/winter-spiti-expedition-december-2026/\"><span class=\"wp-result-icon\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg></span><span class=\"wp-result-copy\"><strong>Winter Spiti Expedition</strong><small>8 days · Narkanda, Sangla, Tabo, Kaza, Kalpa, Shimla</small></span><span class=\"wp-result-price\">Check price</span></a><a class=\"wp-result\" data-search=\"Kinnaur &amp; Spiti Christmas Group Tour 8 days · Sangla, Chitkul, Tabo, Kaza winter spiti valley december christmas group chandigarh\" href=\"/kinnaur-spiti-group-tour-december-2026/\"><span class=\"wp-result-icon\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg></span><span class=\"wp-result-copy\"><strong>Kinnaur &amp; Spiti Christmas Group Tour</strong><small>8 days · Sangla, Chitkul, Tabo, Kaza</small></span><span class=\"wp-result-price\">Check price</span></a><a class=\"wp-result\" data-search=\"New Year Winter Spiti Group Tour 8 days · Sangla, Tabo, Kaza, Kalpa spiti valley winter december january 2027 kinnaur group\" href=\"/new-year-winter-spiti-group-tour-2026-2027/\"><span class=\"wp-result-icon\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg></span><span class=\"wp-result-copy\"><strong>New Year Winter Spiti Group Tour</strong><small>8 days · Sangla, Tabo, Kaza, Kalpa</small></span><span class=\"wp-result-price\">Check price</span></a><a class=\"wp-result\" data-search=\"Spiti Valley Tour from Delhi Pickup and departure options winter spiti valley delhi group\" href=\"/spiti-tour-from-delhi/\"><span class=\"wp-result-icon\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg></span><span class=\"wp-result-copy\"><strong>Spiti Valley Tour from Delhi</strong><small>Pickup and departure options</small></span><span class=\"wp-result-price\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m9 5 7 7-7 7\"/></svg></span></a><a class=\"wp-result\" data-search=\"Spiti Valley Tour from Chandigarh Pickup and departure options winter spiti valley chandigarh group\" href=\"/spiti-tour-from-chandigarh/\"><span class=\"wp-result-icon\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg></span><span class=\"wp-result-copy\"><strong>Spiti Valley Tour from Chandigarh</strong><small>Pickup and departure options</small></span><span class=\"wp-result-price\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m9 5 7 7-7 7\"/></svg></span></a><a class=\"wp-result\" data-search=\"Spiti Valley Solo Trip Individual group seats winter spiti valley solo group\" href=\"/spiti-valley-solo-trip/\" hidden><span class=\"wp-result-icon\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg></span><span class=\"wp-result-copy\"><strong>Spiti Valley Solo Trip</strong><small>Individual group seats</small></span><span class=\"wp-result-price\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m9 5 7 7-7 7\"/></svg></span></a><a class=\"wp-result\" data-search=\"Spiti Valley Couple Tour Double sharing and two-person options winter spiti valley couple\" href=\"/spiti-valley-couple-tour/\" hidden><span class=\"wp-result-icon\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg></span><span class=\"wp-result-copy\"><strong>Spiti Valley Couple Tour</strong><small>Double sharing and two-person options</small></span><span class=\"wp-result-price\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m9 5 7 7-7 7\"/></svg></span></a><a class=\"wp-result\" data-search=\"Private Spiti Valley Tour Custom itinerary and dedicated vehicle winter spiti valley private kinnaur taxi cab\" href=\"/spiti-valley-private-tour/\" hidden><span class=\"wp-result-icon\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg></span><span class=\"wp-result-copy\"><strong>Private Spiti Valley Tour</strong><small>Custom itinerary and dedicated vehicle</small></span><span class=\"wp-result-price\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m9 5 7 7-7 7\"/></svg></span></a><a class=\"wp-result\" data-search=\"Winter Spiti Travel Guide Weather, routes and heated stays winter spiti valley kinnaur snow weather guide\" href=\"/blog/winter-spiti-tour-2027/\" hidden><span class=\"wp-result-icon\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg></span><span class=\"wp-result-copy\"><strong>Winter Spiti Travel Guide</strong><small>Weather, routes and heated stays</small></span><span class=\"wp-result-price\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m9 5 7 7-7 7\"/></svg></span></a><a class=\"wp-result\" data-search=\"Winter Spiti Stay Checklist Accommodation and heating preparation winter spiti valley hotel homestay heating\" href=\"/blog/winter-spiti-stay-checklist-2027/\" hidden><span class=\"wp-result-icon\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg></span><span class=\"wp-result-copy\"><strong>Winter Spiti Stay Checklist</strong><small>Accommodation and heating preparation</small></span><span class=\"wp-result-price\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m9 5 7 7-7 7\"/></svg></span></a><a class=\"wp-result\" data-search=\"Spiti Valley Tour Packages Group and private journeys\" href=\"/spiti-valley-tours/\" hidden><span class=\"wp-result-icon\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg></span><span class=\"wp-result-copy\"><strong>Spiti Valley Tour Packages</strong><small>Group and private journeys</small></span><span class=\"wp-result-price\">›</span></a><a class=\"wp-result\" data-search=\"Kinnaur Tours Sangla, Chitkul and Kalpa\" href=\"/kinnaur-tours/\" hidden><span class=\"wp-result-icon\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg></span><span class=\"wp-result-copy\"><strong>Kinnaur Tours</strong><small>Sangla, Chitkul and Kalpa</small></span><span class=\"wp-result-price\">›</span></a><a class=\"wp-result\" data-search=\"Narkanda Tours Himachal mountain journeys\" href=\"/narkanda-tours/\" hidden><span class=\"wp-result-icon\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg></span><span class=\"wp-result-copy\"><strong>Narkanda Tours</strong><small>Himachal mountain journeys</small></span><span class=\"wp-result-price\">›</span></a><a class=\"wp-result\" data-search=\"Cabs &amp; Vehicles Private taxis and drivers\" href=\"/spiti-valley-taxi-service/\" hidden><span class=\"wp-result-icon\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg></span><span class=\"wp-result-copy\"><strong>Cabs &amp; Vehicles</strong><small>Private taxis and drivers</small></span><span class=\"wp-result-price\">›</span></a><a class=\"wp-result\" data-search=\"Hotels &amp; Homestays Spiti accommodation\" href=\"/spiti-valley-hotels-homestays/\" hidden><span class=\"wp-result-icon\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg></span><span class=\"wp-result-copy\"><strong>Hotels &amp; Homestays</strong><small>Spiti accommodation</small></span><span class=\"wp-result-price\">›</span></a><a class=\"wp-result\" data-search=\"Smart Travel Hub Route planner and cost calculator\" href=\"/smart-travel-hub/\" hidden><span class=\"wp-result-icon\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg></span><span class=\"wp-result-copy\"><strong>Smart Travel Hub</strong><small>Route planner and cost calculator</small></span><span class=\"wp-result-price\">›</span></a><a class=\"wp-result\" data-search=\"Family Spiti Trip Private family packages\" href=\"/spiti-valley-family-tour/\" hidden><span class=\"wp-result-icon\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg></span><span class=\"wp-result-copy\"><strong>Family Spiti Trip</strong><small>Private family packages</small></span><span class=\"wp-result-price\">›</span></a><a class=\"wp-result\" data-search=\"Summer Spiti Seasonal tour options\" href=\"/summer-spiti-tour/\" hidden><span class=\"wp-result-icon\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg></span><span class=\"wp-result-copy\"><strong>Summer Spiti</strong><small>Seasonal tour options</small></span><span class=\"wp-result-price\">›</span></a><a class=\"wp-result\" data-search=\"Shimla &amp; Kinnaur 5-day tour\" href=\"/shimla-kinnaur-valley-5-day-tour/\" hidden><span class=\"wp-result-icon\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><path d=\"M8 6h8a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h8\"/></svg></span><span class=\"wp-result-copy\"><strong>Shimla &amp; Kinnaur</strong><small>5-day tour</small></span><span class=\"wp-result-price\">›</span></a></div><p id=\"wp-result-status\" role=\"status\" aria-live=\"polite\"></p><p id=\"wp-no-results\" hidden>No matching trips. Try Spiti, Kinnaur, Delhi or <a href=\"/#packages\">browse all packages</a>.</p><small class=\"wp-price-note\">Starting prices are indicative. Confirm dates, sharing and availability on the trip page.</small></section></dialog>\n";document.body.prepend(holder.content);syncDestinationLinks(document.getElementById('winter-pilot-header'));}try{(()=>{'use strict';const header=document.getElementById('winter-pilot-header'),dialog=document.getElementById('winter-search-dialog'),open=header.querySelector('.wp-search-open'),close=dialog.querySelector('.wp-close'),input=document.getElementById('wp-query'),rows=Array.from(dialog.querySelectorAll('.wp-result')),chips=Array.from(dialog.querySelectorAll('.wp-chips button')),status=document.getElementById('wp-result-status'),title=document.getElementById('wp-result-title'),empty=document.getElementById('wp-no-results'),menu=header.querySelector('.wp-menu');const normalize=s=>s.toLowerCase().trim().replace(/[^a-z0-9]+/g,' ').trim();function render(){const q=normalize(input.value),words=q.split(' ').filter(Boolean);let count=0;rows.forEach((row,i)=>{const hay=normalize(row.dataset.search);const visible=words.length?words.every(w=>hay.includes(w)):i<5;row.hidden=!visible;if(visible)count++});chips.forEach(chip=>chip.setAttribute('aria-pressed',String(q===normalize(chip.dataset.query))));title.textContent=q?'Matching trips':'Popular trips';empty.hidden=count!==0;status.textContent=q?count+' matching '+(count===1?'trip':'trips'):''}// Scope the single-border treatment to the search control; older important cascade layers cannot override inline important styles.
for(const [property,value] of Object.entries({"border":"0","outline":"0","outline-offset":"0","box-shadow":"none","background":"transparent","appearance":"none","-webkit-appearance":"none"}))input.style.setProperty(property,value,"important");
const searchWrap=input.closest(".wp-input-wrap");
if(searchWrap){searchWrap.style.setProperty("outline","none","important");searchWrap.style.setProperty("box-shadow","none","important");}
function show(){if(menu.open)menu.open=false;input.value='';render();if(!dialog.open)dialog.showModal();input.focus()}open.addEventListener('click',show);close.addEventListener('click',()=>dialog.close());input.addEventListener('input',render);chips.forEach(chip=>chip.addEventListener('click',()=>{input.value=chip.dataset.query;render();input.focus()}));dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close()});dialog.addEventListener('close',()=>open.focus());document.addEventListener('click',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});render()})();
root.classList.add('hoe-editorial-header-ready')}catch(e){document.getElementById('winter-pilot-header')?.remove();document.getElementById('winter-search-dialog')?.remove();root.classList.remove('hoe-editorial-header-ready');console.warn('Editorial navigation fallback',e)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
if(!document.querySelector('script[src*="hoe-navigation-swipe-controls.js"]')){const controls=document.createElement('script');controls.src='/hoe-navigation-swipe-controls.js?v=4';controls.defer=true;document.head.appendChild(controls);}


/* Universal guest-card touch feedback, without changing navigation or swipe behaviour. */
function mountCardPress(){
 if(!document.body||document.getElementById("hoe-card-press-style-v1"))return;
 const style=document.createElement("style");style.id="hoe-card-press-style-v1";
 style.textContent='html.hoe-editorial-guest:not(.hoe-card-keyboard-nav) body .hoe-card-press-active{outline:none!important;outline-offset:0!important;} html.hoe-editorial-guest body .hoe-card-press-active{filter:brightness(.94)!important;} html.hoe-editorial-guest body :is(.hoe-destination-rail,.packages-carousel,.featured-travel-carousel,#packageList,#heroPromoTrack):focus{outline:none!important;outline-offset:0!important;} html.hoe-editorial-guest.hoe-card-keyboard-nav body :is(.hoe-destination-rail,.packages-carousel,.featured-travel-carousel,#packageList,#heroPromoTrack):focus-visible{outline:2px solid #9a4215!important;outline-offset:-3px!important;} @media(prefers-reduced-motion:reduce){html.hoe-editorial-guest body .hoe-card-press-active{filter:none!important}}';
 document.head.append(style);
 const focusRoot=document.documentElement;
 focusRoot.classList.add("hoe-card-keyboard-nav");
 document.addEventListener("pointerdown",()=>focusRoot.classList.remove("hoe-card-keyboard-nav"),{capture:true,passive:true});
 document.addEventListener("keydown",e=>{if(["Tab","ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown"].includes(e.key))focusRoot.classList.add("hoe-card-keyboard-nav");},{capture:true});
 const selector=".mobile-next-departure,.hoe-destination-card,.card,.destination-card,.featured-travel-slide,.odyssey-place-card,.odyssey-experience-card,.journey-item,.journal-card,.article-card,.guide-card,.tour-card,.package-card,.trip-card,.hotel-card,.cab-card,.blog-card,.service-card,.wp-result";
 let pressed=null,gesture=null,timer=0;
 function find(target){const card=target?.closest?.(selector);return card&&!card.closest("[aria-hidden=true],[hidden],[inert]")?card:null;}
 function clear(){clearTimeout(timer);pressed?.classList.remove("hoe-card-press-active");pressed=null;gesture=null;}
 function show(card){if(pressed!==card){clear();pressed=card;}card.classList.add("hoe-card-press-active");}
 document.addEventListener("pointerdown",e=>{clear();if(!e.isPrimary||e.button!==0)return;const card=find(e.target);if(!card)return;show(card);gesture={id:e.pointerId,x:e.clientX,y:e.clientY};},{capture:true,passive:true});
 document.addEventListener("pointermove",e=>{if(gesture&&gesture.id===e.pointerId&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>8)clear();},{capture:true,passive:true});
 document.addEventListener("pointerup",e=>{if(gesture?.id!==e.pointerId)return;gesture=null;timer=setTimeout(clear,180);},{capture:true,passive:true});
 document.addEventListener("pointercancel",clear,{capture:true,passive:true});
 document.addEventListener("scroll",()=>{if(gesture)clear();},{capture:true,passive:true});
 document.addEventListener("click",e=>{if(!e.isTrusted||e.detail!==0)return;const card=find(e.target);if(card){show(card);timer=setTimeout(clear,180);}},{capture:true,passive:true});
 window.addEventListener("blur",clear);
 window.addEventListener("pagehide",clear);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mountCardPress,{once:true});else mountCardPress();
})();
/* HOE public motion v1: decorate existing content, never alter routing, prices or submission. */
(()=>{
"use strict";
function mountPublicMotion(){
 if(!document.documentElement.classList.contains("hoe-editorial-guest")||document.documentElement.dataset.hoeMotionMounted)return;
 document.documentElement.dataset.hoeMotionMounted="1";
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 const stepSelector=".hoe-route-day,#eight-day-itinerary li,#destination-itinerary-list > details,.hoe-stay-grid > li";
 const seen=new WeakSet(),values=new WeakMap();
 const animate=(el,cls)=>{if(reduced.matches||!el||!el.isConnected)return;el.classList.remove(cls);requestAnimationFrame(()=>{if(el.isConnected)el.classList.add(cls);});};
 const io="IntersectionObserver" in window?new IntersectionObserver(entries=>{for(const item of entries){if(!item.isIntersecting)continue;io.unobserve(item.target);item.target.classList.add("hoe-motion-route-step");}},{threshold:.2}):null;
 function registerSteps(root){root.querySelectorAll(stepSelector).forEach(el=>{if(seen.has(el))return;seen.add(el);if(io&&!reduced.matches)io.observe(el);else el.classList.add("hoe-motion-route-step");});}
 registerSteps(document);
 const itinerary=document.getElementById("destination-itinerary-list");
 if(itinerary)new MutationObserver(()=>registerSteps(itinerary)).observe(itinerary,{childList:true});
 const prices="[data-live-price],[data-trip-fact=price],[data-trip-fact=seats],.hoe-destination-price,.mobile-departure-price";
 function trackValues(root){root.querySelectorAll(prices).forEach(el=>{const next=el.textContent.trim(),old=values.get(el);values.set(el,next);if(old!==undefined&&old!==next&&next&&/\d/.test(next))animate(el,"hoe-motion-value-changed");});}
 const priceRoots=[document.getElementById("tour"),document.getElementById("heroPromoTrack"),...document.querySelectorAll(".hoe-destination-card")].filter(Boolean);
 for(const root of priceRoots){trackValues(root);new MutationObserver(()=>trackValues(root)).observe(root,{childList:true,characterData:true,subtree:true});}
 let cab=null;
 document.addEventListener("click",event=>{
  const item=event.target?.closest?.("#cabList .cab-card");
  if(item&&item!==cab){cab?.classList.remove("hoe-motion-cab-selected");cab=item;animate(item,"hoe-motion-cab-selected");}
 },{passive:true});
 const successObserver=new MutationObserver(records=>{for(const r of records){const el=r.target;if(el.matches?.(".hoe-lead-status[data-state=success]"))animate(el,"hoe-motion-success");}});
 successObserver.observe(document.body,{subtree:true,attributes:true,attributeFilter:["data-state"]});
 document.addEventListener("toggle",event=>{const el=event.target;if(el.matches?.(".hoe-route-day")&&el.open&&!reduced.matches){for(const child of el.children)if(child.tagName!=="SUMMARY")animate(child,"hoe-motion-detail-enter");}},true);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mountPublicMotion,{once:true});else mountPublicMotion();
})();


/* Shared reference-style itinerary: readable day headings and bullet plans.
   Source routes, distances, availability, inclusions and safety notes are untouched. */
(() => {
  "use strict";
  const selectors = "#itinerary,#eight-day-itinerary,#winter-sample-itinerary,#itineraryContent .days,.hoe-package-itinerary-body,#promo-itinerary-text,#guest-itinerary-popup .guest-itinerary-content";
  const css = String.raw`
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) {background:#fff!important;background-image:none!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;opacity:1!important;border:1px solid #e4ded4!important;border-radius:10px!important;padding:clamp(16px,3vw,30px)!important;box-shadow:none!important;text-align:left!important;min-width:0!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) :is(h2,h3,h4,p,li,span,strong,div,summary,small){color:#14283e!important;-webkit-text-fill-color:#14283e!important;opacity:1!important;text-shadow:none!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) .hoe-itinerary-heading{color:#b94e22!important;-webkit-text-fill-color:#b94e22!important;font:750 clamp(21px,4vw,28px)/1.25 system-ui,sans-serif!important;letter-spacing:0!important;text-transform:none!important;margin:0 0 20px!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) .hoe-itinerary-entry{display:block!important;position:relative!important;grid-template-columns:none!important;background:transparent!important;background-image:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding:0!important;margin:0 0 23px!important;min-height:0!important;list-style:none!important;text-align:left!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) .hoe-itinerary-entry::before,html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) .hoe-itinerary-entry::after{content:none!important;display:none!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) .hoe-itinerary-day-heading{display:block!important;position:static!important;background:none!important;border:0!important;padding:0!important;margin:0 0 11px!important;font:700 16px/1.5 system-ui,sans-serif!important;letter-spacing:0!important;text-transform:none!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;overflow-wrap:anywhere!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) .hoe-itinerary-day-heading :is(.day,.day-number,.journey-day-number){display:inline!important;font:inherit!important;background:none!important;padding:0!important;margin:0 4px 0 0!important;color:inherit!important;letter-spacing:0!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) summary.hoe-itinerary-day-heading{display:list-item!important;list-style:disclosure-open inside!important;cursor:pointer!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) details:not([open])>summary.hoe-itinerary-day-heading{list-style:disclosure-closed inside!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) .hoe-itinerary-day-heading::after{content:none!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) :is(.hoe-itinerary-bullets,.hoe-route-spots ul){display:block!important;list-style:disc outside!important;padding:0 0 0 21px!important;margin:0 0 9px!important;background:none!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) :is(.hoe-itinerary-bullets,.hoe-route-spots ul)>li{display:list-item!important;list-style:disc outside!important;padding:0!important;margin:0 0 8px!important;font:400 14px/1.65 system-ui,sans-serif!important;border:0!important;background:none!important;box-shadow:none!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) .hoe-itinerary-bullets>li::before{content:none!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) .hoe-itinerary-bullets>li::marker{color:#14283e!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) :is(.hoe-trip-timeline,.hoe-standard-itinerary-days,.hoe-itinerary-day-list,.promo-day-list){display:block!important;padding:0!important;margin:0!important;list-style:none!important;background:none!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) :is(.hoe-trip-timeline,.hoe-standard-itinerary-days)::before{display:none!important;content:none!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) :is(.hoe-route-estimate,.hoe-route-spots,.hoe-trip-chips,.hoe-trip-chip,.day-content,.hoe-package-day-field){display:block!important;padding:0!important;margin:0 0 9px!important;background:none!important;border:0!important;box-shadow:none!important;font:400 14px/1.65 system-ui,sans-serif!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) .hoe-trip-chip{display:inline-flex!important;align-items:center!important;gap:4px!important;margin-right:13px!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) :is(.hoe-trip-day-number,.journey-thumb,.hoe-package-day-field-label){display:none!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) :is(.overnight,.promo-day-stay,.hoe-package-day-stay){font:inherit!important;text-transform:none!important;letter-spacing:0!important;background:none!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) :is(.hoe-route-estimate,.hoe-route-spots,.hoe-route-stay) svg{width:15px!important;height:15px!important;vertical-align:middle!important;color:#14283e!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) a{color:#994018!important;-webkit-text-fill-color:#994018!important;text-decoration:underline!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) .hoe-itinerary-day-heading strong{font:inherit!important}
@media(max-width:600px){html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) .hoe-itinerary-day-heading{font-size:15px!important}html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) .hoe-itinerary-entry{margin-bottom:21px!important}}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) :is(.hoe-route-estimate,.hoe-route-spots,.hoe-route-stay){display:flex!important;flex-direction:row!important;align-items:flex-start!important;gap:8px!important;min-width:0!important;max-width:100%!important;margin:0 0 9px!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) :is(.hoe-route-estimate,.hoe-route-spots,.hoe-route-stay)>svg,html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) .hoe-itinerary-bullets>li>svg[viewBox="0 0 24 24"]{display:inline-block!important;width:18px!important;height:18px!important;min-width:18px!important;min-height:18px!important;max-width:18px!important;max-height:18px!important;flex:0 0 18px!important;margin:2px 0 0!important;padding:0!important;vertical-align:middle!important;fill:none!important;stroke:#9a4215!important;stroke-width:1.8!important;stroke-linecap:round!important;stroke-linejoin:round!important;overflow:hidden!important;transform:none!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) :is(.hoe-route-estimate,.hoe-route-spots,.hoe-route-stay)>:is(div,span){flex:1 1 0!important;min-width:0!important;overflow-wrap:anywhere!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) .hoe-route-spots>div>strong{display:block!important;margin:0 0 5px!important;line-height:22px!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) .hoe-route-spots>div>ul{margin:0!important}
html body :is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper):is(#hoe-itinerary-priority,.hoe-itinerary-paper) .hoe-route-stay>span{line-height:22px!important}
`;
  function sentences(value) {
    return String(value||"").trim().split(/\n+|(?<=[.!?])\s+(?=[A-Z])|;\s+(?=[A-Z])/).map(s=>s.trim().replace(/^[•●]\s*/,"")).filter(Boolean);
  }
  function bullet(node, prefix="") {
    if (!node || !node.textContent.trim() || node.closest(".hoe-itinerary-bullets")) return;
    if (node.matches(".hoe-route-stay,.hoe-route-estimate,.hoe-route-spots")) return;
    const ul=document.createElement("ul"); ul.className="hoe-itinerary-bullets";
    if(node.children.length && node.querySelector("a,button,svg,img,input,select,textarea,code,em")) {
      const li=document.createElement("li");
      if(prefix)li.append(document.createTextNode(prefix));
      while(node.firstChild)li.append(node.firstChild);
      ul.append(li);
    } else {
      const value=[...node.childNodes].map(n=>n.nodeType===1&&/^overnight\b/i.test(n.textContent.trim())?"\n"+n.textContent:n.textContent).join("");
      for(const s of sentences(value)){
        const li=document.createElement("li");li.textContent=prefix+s;ul.append(li);
      }
    }
    if(ul.children.length)node.replaceWith(ul);
  }
  function head(el, number) {
    if(!el)return;
    el.classList.add("hoe-itinerary-day-heading");
    if(number&&!/^day\s+\d+/i.test(el.textContent.trim()))el.prepend(document.createTextNode("Day "+number+": "));
    const label=el.querySelector(":scope > .day,:scope > .journey-day-number");
    if(label){const m=label.textContent.match(/\d+/);if(m)label.textContent="Day "+Number(m[0])+": ";}
  }
  function entry(el) { el.classList.add("hoe-itinerary-entry"); }
  function format(panel){
    if(panel.id==="itinerary" && !panel.querySelector("details,.hoe-trip-timeline,ol, .hoe-itinerary-entry"))return;
    if(panel.matches("#itineraryContent .days") && !panel.querySelector(".day-number")?.textContent.match(/day\s+\d/i))return;
    const rows=panel.querySelectorAll("details,.hoe-standard-itinerary-day,.hoe-trip-timeline > li,.promo-day-card,.hoe-package-day-card,.day-content");
    const simple=[...panel.querySelectorAll("ol")].filter(o=>o.children.length&&[...o.children].every(li=>li.tagName==="LI"&&/^day\s+\d/i.test(li.firstElementChild?.textContent.trim()||"")));
    if(!rows.length&&!simple.length&&!panel.querySelector(".hoe-itinerary-entry"))return;
    panel.classList.add("hoe-itinerary-paper");
    let h=panel.querySelector(":scope > h2,:scope > h3");
    if(!h){h=document.createElement("h2");h.textContent="Itinerary";panel.prepend(h);}
    h.classList.add("hoe-itinerary-heading");
    for(const row of rows){
      if(row.dataset.hoeReferenceItinerary==="1")continue;
      row.dataset.hoeReferenceItinerary="1";
      if(row.matches("details")){
        entry(row);row.open=true;head(row.querySelector("summary"));
        [...row.querySelectorAll(":scope > p")].forEach(p=>bullet(p));
      }else if(row.matches(".hoe-standard-itinerary-day")){
        entry(row);row.removeAttribute("style");
        const [title,meta,description]=row.children;
        [title,meta,description].filter(Boolean).forEach(x=>x.removeAttribute("style"));
        head(title);
        if(meta){
          const parts=meta.textContent.split(/\s*·\s*(?=Overnight:)/i);
          meta.textContent=parts[0];bullet(meta);
          if(parts[1]){const p=document.createElement("p");p.textContent=parts[1];row.append(p);bullet(p);}
        }
        bullet(description);
      }else if(row.matches(".hoe-trip-timeline > li")){
        entry(row);const a=row.querySelector("article");if(!a)continue;entry(a);head(a.querySelector("h3"));
        [...a.querySelectorAll(":scope > p")].forEach(p=>bullet(p));
      }else if(row.matches(".promo-day-card")){
        entry(row);head(row.querySelector("h4"));const stay=row.querySelector(".promo-day-stay");bullet(row.querySelector(".promo-day-description"));if(stay){row.append(stay);bullet(stay);}
      }else if(row.matches(".hoe-package-day-card")){
        entry(row);const label=row.querySelector(".hoe-package-day-label"),title=row.querySelector("h3");head(title,label?.textContent.match(/\d+/)?.[0]);if(label)label.remove();
        const desc=row.querySelector(".hoe-package-day-description"),stay=row.querySelector(".hoe-package-day-stay");
        if(desc)bullet(desc);if(stay){const field=stay.parentElement;row.append(field);bullet(stay,"Overnight stay: ");}
      }else if(row.matches(".day-content")){
        const card=row.parentElement;const number=card.querySelector(".day-number");if(!number||!/^day\s+\d/i.test(number.textContent.trim()))continue;
        entry(card);head(row.querySelector("h3"),number.textContent.match(/\d+/)?.[0]);number.remove();
        [...row.querySelectorAll(":scope > p,:scope > .overnight")].forEach(p=>bullet(p));
      }
    }
    for(const list of simple){
      if(list.matches(".hoe-standard-itinerary-days"))continue;
      list.classList.add("hoe-itinerary-day-list");
      for(const li of [...list.children]){
        if(li.dataset.hoeReferenceItinerary==="1")continue;
        li.dataset.hoeReferenceItinerary="1";entry(li);
        const title=li.firstElementChild;
        if(!title)continue;head(title);
        const rest=document.createElement("p");
        for(const n of [...li.childNodes])if(n!==title)rest.append(n);
        if(rest.textContent.trim()){li.append(rest);bullet(rest);}
      }
    }
  }
  function mount(){
    if(document.getElementById("hoe-reference-itinerary-style"))return;
    const style=document.createElement("style");style.id="hoe-reference-itinerary-style";style.textContent=css;document.head.append(style);
    document.querySelectorAll(selectors).forEach(format);
    const roots=[document.getElementById("tour"),document.getElementById("itineraryContent"),document.getElementById("promo-itinerary-modal"),document.getElementById("guest-itinerary-popup")].filter(Boolean);
    const pending=new Set();let queued=false;
    function schedule(panel){if(!panel)return;pending.add(panel);if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;for(const p of pending)if(p.isConnected)format(p);pending.clear();});}
    const observer=new MutationObserver(records=>{
      for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1){
        if(n.matches(selectors))schedule(n);
        n.querySelectorAll(selectors).forEach(schedule);
        if(n.matches("details,.promo-day-card,.hoe-package-day-card,.day,.hoe-standard-itinerary-day,ol"))schedule(n.closest(selectors));
      }
    });
    roots.forEach(r=>observer.observe(r,{childList:true,subtree:true}));
    if(document.getElementById("heroPromoTrack")||document.getElementById("packageList")) {
      const modalObserver=new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1&&n.matches(".hoe-package-itinerary-modal")){
        observer.observe(n,{childList:true,subtree:true});n.querySelectorAll(selectors).forEach(schedule);
      }});
      modalObserver.observe(document.body,{childList:true});
    }
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();


/* Public Udyam registration disclosure: lightweight, responsive, no official emblem. */
(()=>{'use strict';
  const id='hoe-udyam-registration';
  const css=`
    #hoe-udyam-registration{box-sizing:border-box!important;display:grid!important;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:16px;width:min(920px,calc(100% - 32px));margin:24px auto!important;padding:16px 20px!important;border:1px solid #d9c3a8!important;border-radius:16px!important;background:linear-gradient(120deg,#fffaf3,#f5eadb)!important;color:#10243b!important;font-family:inherit!important;line-height:1.4!important;text-align:left!important;box-shadow:0 3px 12px rgba(16,36,59,.06)!important}
    #hoe-udyam-registration *{box-sizing:border-box!important}
    #hoe-udyam-registration .hoe-udyam-mark{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:4px;border-right:1px solid #d9c3a8;padding-right:16px;color:#10243b!important}
    #hoe-udyam-registration .hoe-udyam-mark svg{display:block;width:36px;height:36px;flex:none}
    #hoe-udyam-registration .hoe-udyam-mark span{font-size:10px!important;font-weight:800!important;letter-spacing:1px!important;color:#10243b!important}
    #hoe-udyam-registration .hoe-udyam-copy{min-width:0;display:flex;flex-direction:column;gap:3px}
    #hoe-udyam-registration .hoe-udyam-title{font-size:clamp(16px,2.5vw,22px)!important;font-weight:800!important;color:#10243b!important;line-height:1.2!important}
    #hoe-udyam-registration .hoe-udyam-caption{font-size:12px!important;color:#3c4c5a!important;font-weight:500!important}
    #hoe-udyam-registration .hoe-udyam-number{display:inline-block;align-self:flex-start;max-width:100%;padding:5px 9px;margin-top:3px;border-radius:7px;background:#10243b!important;color:#fff!important;font-size:clamp(11px,1.7vw,14px)!important;font-weight:750!important;letter-spacing:.2px;overflow-wrap:anywhere;user-select:text}
    #hoe-udyam-registration a.hoe-udyam-verify{color:#10243b!important;font-size:12px!important;font-weight:700!important;text-decoration:underline!important;text-underline-offset:3px;white-space:normal}
    #hoe-udyam-registration a:focus-visible{outline:2px solid #b85b13;outline-offset:4px}
    @media(max-width:600px){#hoe-udyam-registration{width:calc(100% - 24px);grid-template-columns:auto minmax(0,1fr);gap:8px 12px;padding:12px!important;margin:16px auto!important;border-radius:13px!important}#hoe-udyam-registration .hoe-udyam-mark{padding-right:10px;grid-row:1 / span 2}#hoe-udyam-registration .hoe-udyam-mark svg{width:30px;height:30px}#hoe-udyam-registration .hoe-udyam-caption{font-size:11px!important}#hoe-udyam-registration a.hoe-udyam-verify{grid-column:2;font-size:11px!important}}
  `;
  function mount(){
    if(document.getElementById(id))return;
    if(location.pathname.split('/').some(part=>/^(admin|calling|staff|b2b-sales-desk|research)/i.test(part)))return;
    const footer=document.querySelector('footer#siteFooter,body > footer,footer.site-footer,footer.foot,footer.bp-footer,footer');
    if(!footer||!footer.parentNode||footer.classList.contains('hoe-compact-footer'))return;
    const style=document.createElement('style');style.id=id+'-style';style.textContent=css;
    if(!document.getElementById(style.id))document.head.append(style);
    const card=document.createElement('aside');card.id=id;card.setAttribute('aria-label','Business registration');
    card.innerHTML='<div class="hoe-udyam-mark" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M24 4 41 10v13c0 10-7 16-17 21C14 39 7 33 7 23V10L24 4Z" stroke="#10243b" stroke-width="2.7" stroke-linejoin="round"/><path d="m15 24 6 6 12-13" stroke="#ce7428" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><span>MSME</span></div><div class="hoe-udyam-copy"><strong class="hoe-udyam-title">Udyam Registered</strong><span class="hoe-udyam-caption">MSME Registered Enterprise · Himalayan Odyssey Expedition</span><span class="hoe-udyam-number">UDYAM-HP-09-0043133</span></div><a class="hoe-udyam-verify" href="https://udyamregistration.gov.in/udyam_verify.aspx" target="_blank" rel="noopener noreferrer">Verify registration ↗</a>';
    footer.parentNode.insertBefore(card,footer);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
  window.addEventListener('load',mount,{once:true});
})();


/* Public auto-hide scrollbars — page and horizontal card rails. */
(()=>{
  "use strict";
  if (window.hoeAutoScrollbars || location.pathname.split("/").some(part=>/^(admin|calling|staff|b2b-sales-desk|research)/i.test(part))) return;
  window.hoeAutoScrollbars=true;
  function mount(){
    if (!document.body) return;
    const root=document.documentElement;
    const selector="#heroPromoTrack,.hoe-destination-rail,#cabList,#galleryList,#featuredTravelTrack,#itineraryList,#packageList,#destinationsCarousel,.packages-carousel,.guides-carousel,.destinations-carousel,.hoe-odyssey-ribbon,.odyssey-place-grid,.odyssey-experiences,.hoe-card-rail,.card-carousel,.cards-carousel,.hoe-gallery-rail,.hoe-horizontal-rail";
    const style=document.createElement("style");
    style.id="hoe-public-auto-scrollbars";
    style.textContent=`
      html.hoe-auto-scrollbars,html.hoe-auto-scrollbars body,html.hoe-auto-scrollbars .hoe-auto-scroll-host{scrollbar-width:none!important}
      html.hoe-auto-scrollbars::-webkit-scrollbar,html.hoe-auto-scrollbars body::-webkit-scrollbar,html.hoe-auto-scrollbars .hoe-auto-scroll-host::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}
      html.hoe-auto-scrollbars .hoe-auto-scroll-track{box-sizing:border-box!important;position:relative;display:block;flex:0 0 auto;grid-column:1/-1;align-self:stretch;width:100%;max-width:100%;height:10px;margin:5px auto 1px;padding:0;border:0;border-radius:99px;background:transparent;opacity:0;visibility:visible;pointer-events:none;transition:opacity .22s ease;touch-action:pan-y;user-select:none;cursor:pointer}
      html.hoe-auto-scrollbars .hoe-auto-scroll-track::before{content:"";position:absolute;inset:3px 0;border-radius:99px;background:rgba(20,40,62,.14);pointer-events:none}
      html.hoe-auto-scrollbars .hoe-auto-scroll-track .hoe-auto-scroll-thumb{position:absolute;left:0;top:3px;height:4px;min-width:0;border-radius:99px;background:#14283e;box-shadow:0 0 0 1px rgba(255,255,255,.32);pointer-events:none}
      html.hoe-auto-scrollbars .hoe-auto-scroll-track.is-visible,html.hoe-auto-scrollbars .hoe-auto-scroll-track:focus-visible{opacity:1;pointer-events:auto}
      html.hoe-auto-scrollbars .hoe-auto-scroll-track:focus-visible{outline:2px solid #f28b45;outline-offset:2px}
      html.hoe-auto-scrollbars .hoe-auto-scroll-track[hidden]{display:none!important}
      html.hoe-auto-scrollbars .hoe-auto-page-scroll{position:fixed!important;z-index:9997;right:2px;top:10vh;bottom:10vh;width:10px;height:auto;max-width:none;margin:0;touch-action:none}
      html.hoe-auto-scrollbars .hoe-auto-page-scroll::before{inset:0 3px}
      html.hoe-auto-scrollbars .hoe-auto-page-scroll .hoe-auto-scroll-thumb{top:0;left:3px;width:4px;min-height:0;height:24px}
      html.hoe-auto-scrollbars .hoe-auto-scroll-track.is-dragging{touch-action:none}
      html.hoe-auto-scrollbars .hoe-auto-scroll-legacy{visibility:hidden!important;opacity:0!important;pointer-events:none!important}
      html.hoe-auto-scrollbars #scrollProgress{opacity:0!important;transition:opacity .22s ease}
      html.hoe-auto-scrollbars.hoe-page-scrolling #scrollProgress{opacity:1!important}
      @media(max-width:760px){html.hoe-auto-scrollbars .hoe-auto-scroll-track{height:8px;margin:4px auto 1px}html.hoe-auto-scrollbars .hoe-auto-scroll-track::before{inset:2px 0}html.hoe-auto-scrollbars .hoe-auto-scroll-track .hoe-auto-scroll-thumb{top:2px;height:4px}html.hoe-auto-scrollbars .hoe-auto-page-scroll{right:1px;width:8px;height:auto;margin:0}html.hoe-auto-scrollbars .hoe-auto-page-scroll::before{inset:0 2px}html.hoe-auto-scrollbars .hoe-auto-page-scroll .hoe-auto-scroll-thumb{top:0;left:2px;width:4px}}
      @media(prefers-reduced-motion:reduce){html.hoe-auto-scrollbars .hoe-auto-scroll-track,html.hoe-auto-scrollbars #scrollProgress{transition:none!important}}
    `;
    document.head.append(style);
    root.classList.add("hoe-auto-scrollbars");
    const records=new Map();
    let scanFrame=0, pageFrame=0, count=0;
    const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
    const pageRoot=()=>root.classList.contains("hoe-ios26-scroll-shell")?document.body:(document.scrollingElement||root);
    function makeBar(vertical, host){
      const track=document.createElement("div"),thumb=document.createElement("span");
      track.className="hoe-auto-scroll-track"+(vertical?" hoe-auto-page-scroll":"");
      thumb.className="hoe-auto-scroll-thumb";
      track.append(thumb);
      track.setAttribute("role","scrollbar");
      track.setAttribute("aria-label",vertical?"Page scroll position":((host.getAttribute("aria-label")||"Cards")+" scroll position"));
      track.setAttribute("aria-orientation",vertical?"vertical":"horizontal");
      track.setAttribute("aria-valuemin","0");
      track.setAttribute("aria-valuemax","100");
      track.setAttribute("aria-valuenow","0");
      const controlled=vertical?document.body:host;
      if(!controlled.id)controlled.id="hoe-scroll-region-"+(++count);
      track.setAttribute("aria-controls",controlled.id);
      track.tabIndex=0;
      const rec={track,thumb,vertical,host,timer:0,frame:0,drag:null,hover:false,max:0,travel:0};
      const target=()=>vertical?pageRoot():host;
      const measure=()=>{
        const el=target(), size=vertical?el.clientHeight:el.clientWidth, full=vertical?el.scrollHeight:el.scrollWidth;
        const max=Math.max(0,full-size), length=vertical?track.clientHeight:track.clientWidth;
        rec.max=max;
        track.hidden=max<=2||size<=0;
        if(track.hidden)return;
        const actualLength=vertical?track.clientHeight:track.clientWidth;
        const thumbSize=clamp(actualLength*size/full,Math.min(actualLength,vertical?24:28),actualLength);
        rec.travel=Math.max(0,actualLength-thumbSize);
        const offset=vertical?el.scrollTop:el.scrollLeft, fraction=clamp(offset/max,0,1);
        thumb.style[vertical?"height":"width"]=thumbSize+"px";
        thumb.style.transform=(vertical?"translateY(":"translateX(")+(rec.travel*fraction)+"px)";
        track.setAttribute("aria-valuenow",String(Math.round(fraction*100)));
      };
      const hide=()=>{if(rec.drag||rec.hover||track.matches(":focus-visible"))return;track.classList.remove("is-visible");if(vertical)root.classList.remove("hoe-page-scrolling");};
      const reveal=()=>{
        if(track.hidden)return;
        track.classList.add("is-visible");
        if(vertical)root.classList.add("hoe-page-scrolling");
        clearTimeout(rec.timer);rec.timer=setTimeout(hide,1100);
      };
      rec.update=(show=false)=>{if(rec.frame)cancelAnimationFrame(rec.frame);rec.frame=requestAnimationFrame(()=>{rec.frame=0;measure();if(show)reveal();});};
      const setOffset=value=>{const el=target(),next=clamp(value,0,rec.max);if(vertical)el.scrollTop=next;else el.scrollLeft=next;};
      const coordinate=e=>vertical?e.clientY:e.clientX;
      track.addEventListener("pointerdown",e=>{
        if(e.button!==0||!rec.max||!rec.travel)return;
        e.preventDefault();e.stopPropagation();
        const rect=track.getBoundingClientRect(),start=vertical?rect.top:rect.left;
        const thumbRect=thumb.getBoundingClientRect(),thumbStart=vertical?thumbRect.top:thumbRect.left,thumbSize=vertical?thumbRect.height:thumbRect.width;
        const pos=coordinate(e),inside=pos>=thumbStart&&pos<=thumbStart+thumbSize;
        rec.drag={id:e.pointerId,offset:inside?pos-thumbStart:thumbSize/2};
        track.classList.add("is-dragging");track.setPointerCapture?.(e.pointerId);
        setOffset((pos-start-rec.drag.offset)/rec.travel*rec.max);reveal();
      });
      track.addEventListener("pointermove",e=>{if(rec.drag?.id!==e.pointerId)return;const rect=track.getBoundingClientRect();setOffset((coordinate(e)-(vertical?rect.top:rect.left)-rec.drag.offset)/rec.travel*rec.max);});
      const stop=e=>{if(rec.drag?.id!==e.pointerId)return;rec.drag=null;track.classList.remove("is-dragging");reveal();};
      track.addEventListener("pointerup",stop);track.addEventListener("pointercancel",stop);track.addEventListener("lostpointercapture",stop);
      track.addEventListener("keydown",e=>{
        const el=target(),pos=vertical?el.scrollTop:el.scrollLeft,step=(vertical?el.clientHeight:el.clientWidth)*.8;
        const next={Home:0,End:rec.max,PageUp:pos-step,PageDown:pos+step,ArrowUp:pos-40,ArrowDown:pos+40,ArrowLeft:pos-40,ArrowRight:pos+40}[e.key];
        if(next===undefined)return;e.preventDefault();setOffset(next);reveal();
      });
      track.addEventListener("focus",()=>{measure();reveal();});
      track.addEventListener("blur",()=>{rec.hover=false;hide();});
      track.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"){rec.hover=true;reveal();}});
      track.addEventListener("pointerleave",()=>{rec.hover=false;clearTimeout(rec.timer);rec.timer=setTimeout(hide,1100);});
      rec.measure=measure;rec.reveal=reveal;rec.hide=hide;
      return rec;
    }
    const page=makeBar(true,document.body);document.body.append(page.track);
    const pageUpdate=()=>{if(!pageFrame)pageFrame=requestAnimationFrame(()=>{pageFrame=0;page.measure();page.reveal();});};
    window.addEventListener("scroll",e=>{if(e.target===document||e.target===window||e.target===pageRoot()||e.target===document.body)pageUpdate();},{capture:true,passive:true});
    function attach(el){
      if(records.has(el)||el.matches(".hoe-destination-rail"))return;
      const rec=makeBar(false,el);records.set(el,rec);
      el.classList.add("hoe-auto-scroll-host");el.insertAdjacentElement("afterend",rec.track);
      for(const sibling of el.parentElement?.children||[]){
        if(sibling!==el&&sibling.matches(".hoe-destination-progress,.guides-progress,.packages-progress"))sibling.classList.add("hoe-auto-scroll-legacy");
      }
      el.addEventListener("scroll",()=>rec.update(true),{passive:true});
      el.addEventListener("pointerdown",()=>{rec.measure();rec.reveal();},{passive:true});
      el.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"){rec.measure();rec.reveal();}},{passive:true});
      el.addEventListener("focusin",()=>{rec.measure();rec.reveal();});
      resize?.observe(el);
      rec.measure();
    }
    function scan(){
      scanFrame=0;
      for(const el of document.querySelectorAll(selector)){
        if(!(el instanceof HTMLElement)||!el.parentElement)continue;
        const overflow=getComputedStyle(el).overflowX;
        if((overflow==="auto"||overflow==="scroll")&&el.clientWidth>0&&el.scrollWidth>el.clientWidth+2)attach(el);
        const rec=records.get(el);if(rec)rec.measure();
      }
      for(const [el,rec] of records){if(!el.isConnected){resize?.unobserve(el);clearTimeout(rec.timer);rec.track.remove();records.delete(el);}}
      page.measure();
    }
    const schedule=()=>{if(!scanFrame)scanFrame=requestAnimationFrame(scan);};
    const resize=typeof ResizeObserver==="function"?new ResizeObserver(schedule):null;
    resize?.observe(document.body);
    if(typeof MutationObserver==="function")new MutationObserver(mutations=>{
      if(mutations.some(m=>[...m.addedNodes,...m.removedNodes].some(n=>n.nodeType===1&&!n.classList?.contains("hoe-auto-scroll-track")&&!n.classList?.contains("hoe-auto-scroll-thumb"))))schedule();
    }).observe(document.body,{childList:true,subtree:true});
    window.addEventListener("resize",schedule,{passive:true});
    window.addEventListener("load",schedule,{once:true});
    window.addEventListener("pageshow",schedule);
    document.fonts?.ready?.then(schedule);
    schedule();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();


/* HOE GSAP public motion: progressive enhancement, no first-paint or workspace changes. */
(()=>{
  "use strict";
  const root=document.documentElement, reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const selector="main h2, #home h2, .hoe-destination-heading h2, .hoe-promo-section-title, .hoe-destination-card h3, .hoe-itinerary-day-heading:not(summary)";
  const seen=new WeakSet(), active=new Map();
  let observer, loading=false, stopped=false;
  function eligible(){
    return root.classList.contains("hoe-editorial-guest") &&
      !document.body?.classList.contains("hoe-workspace") &&
      !/(?:admin|calling|staff|dashboard|sales-desk|login|account|checkout|reference)/i.test(location.pathname);
  }
  function safe(el){
    if(!el.isConnected||!el.getClientRects().length||el.closest("header,nav,footer,dialog,[role=dialog],form,[hidden],details:not([open]),.hoe-workspace"))return false;
    const style=getComputedStyle(el);
    return style.transform==="none" && !el.style.transform && style.animationName==="none" && style.position!=="fixed" && style.position!=="sticky" && style.visibility==="visible";
  }
  function scan(){
    if(!observer||reduced.matches||!eligible())return;
    let count=0;
    for(const el of document.querySelectorAll(selector)){
      if(++count>100)break;
      if(seen.has(el)||!safe(el))continue;
      seen.add(el);
      if(el.getBoundingClientRect().top<=innerHeight)continue;
      observer.observe(el);
    }
  }
  function animate(el){
    if(reduced.matches||!eligible()||!safe(el))return;
    const tween=window.gsap.fromTo(el,{y:6},{y:0,duration:.42,ease:"power2.out",overwrite:false,clearProps:"transform",onComplete:()=>active.delete(el)});
    active.set(el,tween);
  }
  function mount(){
    if(stopped||reduced.matches||!eligible()||!window.gsap||observer)return;
    observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        observer.unobserve(entry.target);
        animate(entry.target);
      }
    },{threshold:.15});
    scan();
    document.addEventListener("hoe:destination-render",scan,true);
    document.addEventListener("hoe:promotions-refreshed",scan,true);
  }
  function start(){
    if(loading||stopped||reduced.matches||!eligible()||!("IntersectionObserver" in window))return;
    loading=true;
    if(window.gsap){mount();return;}
    const script=document.createElement("script");
    script.src="/vendor/gsap-3.15.1.min.js";
    script.async=true;
    script.onload=mount;
    script.onerror=()=>{stopped=true;};
    document.head.appendChild(script);
  }
  function clear(){
    for(const [el,tween] of active){tween.kill();window.gsap?.set(el,{clearProps:"transform"});}
    active.clear();
  }
  function stop(){
    stopped=true;
    observer?.disconnect();
    clear();
    document.removeEventListener("hoe:destination-render",scan,true);
    document.removeEventListener("hoe:promotions-refreshed",scan,true);
  }
  function ready(){
    if(!eligible()||reduced.matches)return;
    window.addEventListener("scroll",start,{passive:true,once:true});
    reduced.addEventListener?.("change",()=>{if(reduced.matches)stop();});
    window.addEventListener("pagehide",clear);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ready,{once:true});else ready();
})();


/* Button-to-modal interaction inspired by George Martsoukos / Tuts+:
   https://codepen.io/tutsplus/pen/wBwPgZV
   Independent implementation for native HOE dialogs; no changes to enquiry submission. */
(()=>{
  "use strict";
  const root=document.documentElement, reduce=matchMedia("(prefers-reduced-motion: reduce)");
  const dialogs="dialog#hoeCallbackDialog,dialog#hoeDestinationCallback,dialog#hoeWhatsAppLeadDialog";
  const style=document.createElement("style");
  style.id="hoe-callback-morph-v1";
  style.textContent=
    "html.hoe-editorial-guest body dialog[data-hoe-morph='opening'][open]{animation:hoeMorphFormIn .72s cubic-bezier(.22,.68,.22,1) both!important;clip-path:none;}" +
    "html.hoe-editorial-guest body dialog[data-hoe-morph='opening'][open]::backdrop{animation:hoeMorphBackdropIn .72s cubic-bezier(.22,.68,.22,1) both!important;}" +
    "html.hoe-editorial-guest body dialog[data-hoe-morph='ready'][open],html.hoe-editorial-guest body dialog[data-hoe-morph='ready'][open]::backdrop{animation:none!important;clip-path:none!important;}" +
    "html.hoe-editorial-guest body dialog[data-hoe-morph='closing'][open]{animation:hoeMorphFormOut .24s ease both!important;}" +
    "html.hoe-editorial-guest body dialog[data-hoe-morph='closing'][open]::backdrop{animation:hoeMorphBackdropOut .30s ease both!important;}" +
    "@keyframes hoeMorphBackdropIn{0%{clip-path:inset(var(--hoe-morph-pill) round 999px);background-color:rgba(20,40,62,.98)}28%{clip-path:inset(var(--hoe-morph-dot) round 999px);background-color:rgba(20,40,62,.98)}100%{clip-path:inset(-100% round 0);}}" +
    "@keyframes hoeMorphBackdropOut{0%{clip-path:inset(-100% round 0)}72%{clip-path:inset(var(--hoe-morph-dot) round 999px)}100%{clip-path:inset(var(--hoe-morph-pill) round 999px);opacity:0}}" +
    "@keyframes hoeMorphFormIn{0%{translate:var(--hoe-morph-x,0px) var(--hoe-morph-y,0px);scale:var(--hoe-morph-sx,.4) var(--hoe-morph-sy,.1);clip-path:inset(0 round 999px);opacity:.12}28%{translate:var(--hoe-morph-x,0px) var(--hoe-morph-y,0px);scale:var(--hoe-morph-dot-x,.12) var(--hoe-morph-dot-y,.12);clip-path:inset(0 round 999px);opacity:.24}100%{translate:0px 0px;scale:1;clip-path:inset(0 round 20px);opacity:1}}" +
    "@keyframes hoeMorphFormOut{0%{opacity:1;clip-path:inset(0 round 20px)}100%{opacity:0;clip-path:inset(49% 49% round 50%)}}" +
    "@media(prefers-reduced-motion:reduce){html.hoe-editorial-guest body dialog[data-hoe-morph][open],html.hoe-editorial-guest body dialog[data-hoe-morph][open]::backdrop{animation:none!important;clip-path:none!important;opacity:1!important}}";
  const geometry=document.createElement("style");geometry.id="hoe-callback-morph-geometry";
  document.head.append(style,geometry);
  const states=new WeakMap();
  function enabled(){return root.classList.contains("hoe-editorial-guest")&&!document.body?.classList.contains("hoe-workspace")&&!reduce.matches&&!/(?:admin|calling|staff|dashboard|sales-desk|login)/i.test(location.pathname);}
  function triggerOf(target){
    const el=target?.closest?.("button,a,[role=button]");
    if(!el||el.closest("dialog,form")||el.matches(":disabled,[aria-disabled=true]"))return null;
    const label=(el.textContent||"").trim().replace(/\s+/g," ");
    return el.hasAttribute("data-callback")||/^(?:request (?:a )?call\s*back|contact us)$/i.test(label)?el:null;
  }
  const inset=(x,y,w,h,vw,vh)=>[y,vw-x-w,vh-y-h,x].map(n=>Math.round(n)+"px").join(" ");
  function setGeometry(rect){
    const vw=innerWidth,vh=innerHeight,cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
    const size=Math.min(44,rect.height,rect.width);
    if(size<1)return false;
    const pill=inset(rect.left,rect.top,rect.width,rect.height,vw,vh);
    const dot=inset(cx-size/2,cy-size/2,size,size,vw,vh);
    geometry.textContent="html.hoe-editorial-guest body dialog[data-hoe-morph]::backdrop{--hoe-morph-pill:"+pill+";--hoe-morph-dot:"+dot+";}";
    return true;
  }
  function cleanup(dialog){
    const state=states.get(dialog);
    if(state){clearTimeout(state.timer);states.delete(dialog);}
    dialog.removeAttribute("data-hoe-morph");
  }
  function enter(dialog,trigger,rect){
    if(!enabled()||!dialog.open||states.has(dialog)||!setGeometry(rect))return;
    cleanup(dialog);
    const state={trigger,timer:0};states.set(dialog,state);
    const bounds=dialog.getBoundingClientRect(),dot=Math.min(44,rect.height,rect.width);
    if(bounds.width>0&&bounds.height>0){dialog.style.setProperty("--hoe-morph-x",(rect.left+rect.width/2-bounds.left-bounds.width/2)+"px");dialog.style.setProperty("--hoe-morph-y",(rect.top+rect.height/2-bounds.top-bounds.height/2)+"px");dialog.style.setProperty("--hoe-morph-sx",String(rect.width/bounds.width));dialog.style.setProperty("--hoe-morph-sy",String(rect.height/bounds.height));dialog.style.setProperty("--hoe-morph-dot-x",String(dot/bounds.width));dialog.style.setProperty("--hoe-morph-dot-y",String(dot/bounds.height));}
    dialog.dataset.hoeMorph="opening";
    state.timer=setTimeout(()=>{if(dialog.dataset.hoeMorph==="opening")dialog.dataset.hoeMorph="ready";},740);
    dialog.addEventListener("close",()=>cleanup(dialog),{once:true});
  }
  document.addEventListener("hoe:callback-opened",event=>{const dialog=event.detail?.dialog,trigger=event.detail?.trigger,rect=event.detail?.rect;if(dialog?.matches?.(dialogs)&&trigger&&rect)enter(dialog,trigger,rect);});
  function exit(dialog){
    const state=states.get(dialog);
    if(!state||!enabled()||!state.trigger.isConnected||!setGeometry(state.trigger.getBoundingClientRect()))return false;
    if(dialog.dataset.hoeMorph==="closing")return true;
    clearTimeout(state.timer);dialog.dataset.hoeMorph="closing";
    state.timer=setTimeout(()=>{if(dialog.open)dialog.close();cleanup(dialog);},300);
    return true;
  }
  window.addEventListener("click",event=>{
    if(!enabled()||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const trigger=triggerOf(event.target);
    if(!trigger)return;
    const rect=trigger.getBoundingClientRect();
    if(rect.width<1||rect.height<1)return;
    const previous=new Set(document.querySelectorAll("dialog[open]"));
    requestAnimationFrame(()=>{
      const dialog=[...document.querySelectorAll(dialogs)].find(d=>d.open&&!previous.has(d));
      if(dialog)enter(dialog,trigger,rect);
    });
  },{capture:true,passive:true});
  document.addEventListener("click",event=>{
    const close=event.target?.closest?.("button[data-close],button.hoe-lead-close");
    const dialog=close?.closest?.(dialogs);
    if(!dialog||!states.has(dialog)||!exit(dialog))return;
    event.preventDefault();event.stopImmediatePropagation();
  },true);
  document.addEventListener("cancel",event=>{
    const dialog=event.target;
    if(dialog?.matches?.(dialogs)&&states.has(dialog)&&exit(dialog))event.preventDefault();
  },true);
})();

/* Shared dropdown loader for pages served without the Cloudflare build transform. */
(()=>{if(window.HOEGlassSelectLoaded||document.querySelector('script[src*="/hoe-glass-select.js"]'))return;const script=document.createElement("script");script.src="/hoe-glass-select.js?v=20261216-v2";script.defer=true;document.head.append(script)})();


/* Approved compact footer, using the existing favicon and contact SVGs. */
(()=>{'use strict';
function compactFooter(){
const f=document.querySelector('footer.hoe-footer-ui-v1');if(!f||f.classList.contains('hoe-compact-footer'))return;
const brand=f.querySelector('.hoe-footer-brand'),top=f.querySelector('.hoe-footer-top'),nav=f.querySelector('.hoe-footer-nav'),mail=f.querySelector('.hoe-footer-mail-col'),shell=f.querySelector('.hoe-footer-shell'),social=f.querySelector('.hoe-footer-social');if(!brand||!top||!nav||!mail||!shell)return;
const css=document.querySelector('link[href*="/hoe-footer-ui-20261217.css"]');if(css)css.href='/hoe-footer-ui-20261217.css?v=compact-20261218';
f.classList.add('hoe-compact-footer');
brand.querySelector('img').src='/favicon.png';brand.querySelector('strong').innerHTML='HIMALAYAN ODYSSEY <em>EXPEDITION</em>';
const icons=['<path d="m2 20 7-12 4 6 3-4 6 10H2Z"/>','<path d="M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3"/>','<circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M8 5h8a4 4 0 0 1 0 8H8a3 3 0 0 0 0 6h8"/>','<path d="m12 2-6 8h3l-5 7h7v5h2v-5h7l-5-7h3L12 2Z"/>','<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18"/>','<path d="m5 8 2-4h10l2 4 2 3v7h-3v-2H6v2H3v-7l2-3Zm0 0h14M3 12h3m12 0h3"/>','<path d="M3 14v-3a9 9 0 0 1 18 0v3M3 13h4v7H5a2 2 0 0 1-2-2v-5Zm18 0h-4v7h2a2 2 0 0 0 2-2v-5Z"/>'];
const svg=p=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
nav.querySelectorAll('a').forEach((a,i)=>{const label=a.textContent.trim();a.replaceChildren();a.insertAdjacentHTML('afterbegin',svg(icons[i]||icons[0]));const s=document.createElement('span');s.textContent=label;a.append(s);a.insertAdjacentHTML('beforeend',svg('<path d="m9 5 7 7-7 7"/>'));});
const copy=f.querySelector('.hoe-footer-copy');if(copy)copy.innerHTML='<i>Your trusted travel partner in the Himalayas.</i><span class="hoe-footer-address">Narkanda, Shimla, Himachal Pradesh – 171213</span>';
const reg=document.createElement('div');reg.className='hoe-footer-reg';reg.innerHTML='<a href="https://udyamregistration.gov.in/udyam_verify.aspx" target="_blank" rel="noopener noreferrer"><b>MSME · Udyam Registered</b><small>UDYAM-HP-09-0043133</small></a><a href="https://eservices.himachaltourism.gov.in/certificate-validation" target="_blank" rel="noopener noreferrer"><b>Himachal Tourism Approved</b><small>Verify registration ↗</small></a>';brand.parentNode.append(reg);
const email=f.querySelector('.hoe-footer-emails');if(email){['bookings','b2b','info','support'].forEach(prefix=>{const a=email.querySelector('a[href^="mailto:'+prefix+'@"]');if(a)email.append(a)});email.querySelectorAll('.hoe-footer-icon').forEach(s=>s.innerHTML=svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'))}
const title=mail.querySelector('.hoe-footer-title');if(title)title.remove();
if(social){const row=document.createElement('div');row.className='hoe-footer-connect';row.innerHTML='<h2 class="hoe-footer-title">Stay connected</h2>';row.append(social);mail.append(row)}
const scenery=document.createElement('div');scenery.className='hoe-footer-mountains';scenery.setAttribute('aria-hidden','true');top.after(scenery);
const trust=document.createElement('div');trust.className='hoe-footer-trust';['MSME Registered','Local Himalayan Experts','Fixed & Custom Tours','Reliable Cab Services'].forEach((t,i)=>{const d=document.createElement('div');d.innerHTML=svg(icons[[4,0,2,5][i]])+'<span>'+t+'</span>';trust.append(d)});scenery.after(trust);
const existing=f.querySelector('.hoe-footer-existing');if(existing&&existing.textContent.trim()){const details=document.createElement('details');details.className='hoe-footer-more';details.innerHTML='<summary>More travel links</summary>';existing.before(details);details.append(existing)}
const bottom=f.querySelector('.hoe-footer-bottom');if(bottom&&!bottom.querySelector('[href="/sitemap.xml"]')){const a=document.createElement('a');a.href='/sitemap.xml';a.textContent='Sitemap';bottom.append(a)}
document.getElementById('hoe-udyam-registration')?.remove();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',compactFooter,{once:true});else compactFooter();
window.addEventListener('load',compactFooter,{once:true});
})();
