"use strict";
(()=>{
const SUPABASE_URL="https://ynkoiuyjevclypumnyes.supabase.co",SUPABASE_KEY="sb_publishable_Y4JRhHCbljrd5catiUimJw_tr10Qvk-";
function openCabEnquiryPopup(button){
  let d=document.getElementById("hoeCabEnquiryDialog");
  if(d?.open)return;
  if(d?.dataset.pending==="1")return;
  if(d)d.remove();
  d=document.createElement("dialog");d.id="hoeCabEnquiryDialog";d.setAttribute("aria-labelledby","hoeCabEnquiryTitle");
  d.innerHTML=`<style>
#hoeCabEnquiryDialog{box-sizing:border-box!important;width:min(calc(100% - 24px),480px)!important;max-width:480px!important;max-height:calc(100vh - 24px)!important;max-height:calc(100dvh - 24px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px))!important;margin:auto!important;padding:0!important;border:1px solid #d8cbb5!important;border-radius:16px!important;background:#fffdf9!important;color:#14283e!important;font-family:system-ui,-apple-system,sans-serif!important;overflow:hidden!important}
#hoeCabEnquiryDialog[open]{display:flex!important;flex-direction:column!important}
#hoeCabEnquiryDialog::backdrop{background:rgba(20,40,62,.62)}
#hoeCabEnquiryDialog *{box-sizing:border-box}
#hoeCabEnquiryDialog .cab-header{position:relative;flex:none;isolation:isolate;overflow:hidden;background:linear-gradient(115deg,#14283e 20%,#254f60 100%);padding:14px 52px 14px 16px;border-bottom:0}
#hoeCabEnquiryDialog #hoeCabEnquiryTitle{margin:0 0 5px!important;font-size:22px!important;line-height:1.25!important;color:#fffdf9!important;font-weight:750!important}
#hoeCabEnquiryDialog [data-cab-summary]{margin:0!important;font-size:13px!important;line-height:1.45!important;color:#fff5e6!important;overflow-wrap:anywhere;max-width:100%}
#hoeCabEnquiryDialog [data-cab-close]{position:absolute!important;right:10px!important;top:10px!important;width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;padding:0!important;display:grid!important;place-items:center!important;border-radius:50%!important;border:1px solid #ffffff55!important;background:#ffffff18!important;color:#fff!important;font:26px/1 system-ui!important;box-shadow:none!important;cursor:pointer}
#hoeCabEnquiryDialog form{display:flex!important;flex-direction:column!important;flex:1 1 auto!important;min-height:0!important;min-width:0!important;margin:0!important;padding:0!important;gap:0!important;overflow:hidden!important}
#hoeCabEnquiryDialog .cab-fields{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:13px 16px 12px;scroll-padding:12px;background:#fffdf9}
#hoeCabEnquiryDialog .cab-section-title{margin:0 0 9px!important;font-size:11px!important;line-height:1.3!important;letter-spacing:.065em;text-transform:uppercase;font-weight:750;color:#14283e;display:flex;align-items:center;gap:7px}
#hoeCabEnquiryDialog label{display:block!important;min-width:0!important;font-size:12px!important;line-height:1.35!important;font-weight:650!important;margin:0 0 10px!important;color:#14283e!important}
#hoeCabEnquiryDialog input:not([type=checkbox]),#hoeCabEnquiryDialog textarea{display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important;margin:4px 0 0!important;border:1px solid #d8cbb5!important;border-radius:8px!important;padding:8px 10px!important;background:#fff!important;color:#14283e!important;font:16px/1.25 system-ui!important;min-height:44px!important;box-shadow:none!important}
#hoeCabEnquiryDialog input[type=date]{appearance:none;-webkit-appearance:none}
#hoeCabEnquiryDialog input[type=date]::-webkit-date-and-time-value{text-align:left}
#hoeCabEnquiryDialog input:focus-visible,#hoeCabEnquiryDialog textarea:focus-visible,#hoeCabEnquiryDialog button:focus-visible{outline:2px solid #a34d21!important;outline-offset:2px}
#hoeCabEnquiryDialog .cab-enquiry-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:0 10px!important;min-width:0}
#hoeCabEnquiryDialog textarea{resize:vertical;min-height:52px!important}
#hoeCabEnquiryDialog .cab-enquiry-consent{display:flex!important;gap:9px!important;align-items:center!important;font-size:12px!important;font-weight:500!important;margin:0!important;cursor:pointer;background:#edf3ef;padding:10px;border-radius:8px;color:#14283e!important}
#hoeCabEnquiryDialog .cab-enquiry-consent input{appearance:auto!important;-webkit-appearance:checkbox!important;accent-color:#14283e;width:20px!important;height:20px!important;min-width:20px!important;min-height:20px!important;flex:none!important;margin:0!important;padding:0!important}
#hoeCabEnquiryDialog .cab-actions{flex:none;padding:12px 16px max(12px,env(safe-area-inset-bottom,0px));background:#fffdf9;border-top:1px solid #e1d6c5}
#hoeCabEnquiryDialog button[type=submit]{display:block!important;width:100%!important;min-height:46px!important;margin:0!important;background:#f28b45!important;color:#14283e!important;font:750 14px/1.3 system-ui!important;border:0!important;border-radius:9px!important;padding:12px!important;box-shadow:none!important;cursor:pointer}
#hoeCabEnquiryDialog button:disabled{opacity:.65!important;cursor:wait}
#hoeCabEnquiryDialog [data-cab-status]{font-size:12px!important;line-height:1.4!important;margin:7px 0 0!important;overflow-wrap:anywhere}
#hoeCabEnquiryDialog [data-cab-status]:empty{display:none}
#hoeCabEnquiryDialog [data-cab-status][data-state=error]{color:#a13b32!important}
#hoeCabEnquiryDialog .cab-actions a{display:block;margin-top:7px;color:#14283e;font-weight:650;text-decoration:underline}
@media(max-width:350px){#hoeCabEnquiryDialog .cab-fields{padding-inline:12px}#hoeCabEnquiryDialog .cab-actions{padding-inline:12px}#hoeCabEnquiryDialog .cab-enquiry-grid{gap:0 7px!important}}
#hoeCabEnquiryDialog .cab-art{position:absolute;inset:auto 0 0 auto;width:172px;height:108px;z-index:-1;pointer-events:none;opacity:.50}
#hoeCabEnquiryDialog .cab-kicker{display:block;margin:0 0 5px;color:#ffb27f;font-size:10px;font-weight:750;letter-spacing:.1em;text-transform:uppercase}
#hoeCabEnquiryDialog .cab-section-title svg{display:block;width:26px;height:26px;padding:5px;background:#fce5d4;border-radius:8px;color:#994619;flex:none;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#hoeCabEnquiryDialog .cab-section-title.cab-trip-title svg{background:#e0ece7;color:#27604e}
#hoeCabEnquiryDialog button[type=submit] svg{width:18px;height:18px;vertical-align:-4px;margin-right:6px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#hoeCabEnquiryDialog button[type=submit]:hover:not(:disabled){background:#ffad79!important}
#hoeCabEnquiryDialog .cab-vehicle{display:flex;align-items:center;gap:10px;min-width:0;margin-top:10px;padding:8px;border:1px solid #ffffff30;border-radius:11px;background:#14283ed9}
#hoeCabEnquiryDialog .cab-photo[hidden]{display:none!important}
#hoeCabEnquiryDialog .cab-photo:not([hidden]){display:block!important;width:76px!important;height:56px!important;object-fit:cover!important;flex:0 0 76px!important;border-radius:8px!important;margin:0!important}
#hoeCabEnquiryDialog .cab-vehicle-text{min-width:0;flex:1}
#hoeCabEnquiryDialog [data-cab-name]{display:block;color:#fffdf9!important;font-size:14px;line-height:1.3;overflow-wrap:anywhere}
#hoeCabEnquiryDialog [data-cab-summary]{font-size:11px!important;margin-top:3px!important}
#hoeCabEnquiryDialog .cab-progress{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:5px 8px;padding:9px 16px;background:#f5ecdc;color:#14283e;font-size:11px;font-weight:650;flex:none}
#hoeCabEnquiryDialog .cab-progress-track{grid-column:1/-1;height:4px;background:#ded3c3;border-radius:20px;overflow:hidden}
#hoeCabEnquiryDialog .cab-progress-fill{height:100%;width:0;background:#b85222;border-radius:20px;transition:width .24s ease}
#hoeCabEnquiryDialog input:not([type=checkbox]),#hoeCabEnquiryDialog textarea{transition:border-color .18s ease,box-shadow .18s ease,background-color .18s ease}
#hoeCabEnquiryDialog input:not([type=checkbox]):focus,#hoeCabEnquiryDialog textarea:focus{border-color:#b85222!important;background:#fffdf9!important;box-shadow:0 0 0 3px #f28b452b!important}
#hoeCabEnquiryDialog button[type=submit],#hoeCabEnquiryDialog [data-cab-close]{transition:transform .16s ease,background-color .18s ease,opacity .18s ease}
#hoeCabEnquiryDialog button[type=submit]:active:not(:disabled),#hoeCabEnquiryDialog [data-cab-close]:active{transform:scale(.98)}
#hoeCabEnquiryDialog [data-cab-status][data-state=success]{color:#27604e!important}
#hoeCabEnquiryDialog button[type=submit]:disabled{cursor:default}
#hoeCabEnquiryDialog[data-pending="1"] button[type=submit]::after{content:"";display:inline-block;width:12px;height:12px;margin-left:8px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;vertical-align:-2px;animation:hoeCabSpin .8s linear infinite}
@keyframes hoeCabEnter{from{opacity:0;transform:translateY(10px) scale(.985)}to{opacity:1;transform:none}}
@keyframes hoeCabBackdrop{from{opacity:0}to{opacity:1}}
@keyframes hoeCabSun{from{transform:translateY(12px);opacity:.5}to{transform:none;opacity:1}}
@keyframes hoeCabCloud{from{transform:translateX(-10px);opacity:.25}to{transform:translateX(8px);opacity:.8}}
@keyframes hoeCabRoad{from{stroke-dashoffset:30}to{stroke-dashoffset:0}}
@keyframes hoeCabSpin{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:no-preference){
#hoeCabEnquiryDialog[open]{animation:hoeCabEnter .28s cubic-bezier(.2,.75,.25,1) both}
#hoeCabEnquiryDialog[open]::backdrop{animation:hoeCabBackdrop .25s ease both}
#hoeCabEnquiryDialog .cab-sun{animation:hoeCabSun .85s ease-out both}
#hoeCabEnquiryDialog .cab-cloud{animation:hoeCabCloud 2.4s ease-out both}
#hoeCabEnquiryDialog .cab-road{animation:hoeCabRoad 1.4s ease-out both}
}
@media(prefers-reduced-motion:reduce){#hoeCabEnquiryDialog,#hoeCabEnquiryDialog::backdrop,#hoeCabEnquiryDialog *,#hoeCabEnquiryDialog *::before,#hoeCabEnquiryDialog *::after{animation:none!important;transition:none!important}}
@media(max-height:480px){#hoeCabEnquiryDialog .cab-header{padding-block:8px}#hoeCabEnquiryDialog .cab-vehicle{margin-top:5px;padding:5px}#hoeCabEnquiryDialog .cab-photo:not([hidden]){width:48px!important;height:36px!important;flex-basis:48px!important}#hoeCabEnquiryDialog .cab-kicker{display:none}#hoeCabEnquiryDialog .cab-progress{padding-block:5px}#hoeCabEnquiryDialog .cab-actions{padding-block:6px}}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-header{position:relative!important;isolation:isolate!important;min-height:158px;background:#14283e!important;padding:15px 48px 15px 16px!important;overflow:hidden!important}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-header::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#14283ef5 0%,#14283ec7 37%,#14283e38 100%),linear-gradient(0deg,#14283e85,transparent 60%);pointer-events:none}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-photo:not([hidden]){position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:cover!important;object-position:65% 52%;border-radius:0!important;z-index:-2!important;animation:hoeCabPhoto .5s ease-out both}
#hoeCabEnquiryDialog .cab-art{z-index:-2}
#hoeCabEnquiryDialog .cab-header:has(.cab-photo:not([hidden])) .cab-art{display:none}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-header :is(h2,strong,p,.cab-kicker){color:#fff!important;-webkit-text-fill-color:#fff!important;text-shadow:0 1px 8px #14283e}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-kicker{font-size:10px!important;letter-spacing:.13em}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog #hoeCabEnquiryTitle{font-size:25px!important;margin:3px 0 9px!important;line-height:1.1!important}
#hoeCabEnquiryDialog .cab-category{display:inline-block;padding:3px 9px;border-radius:30px;background:#ffe2c7!important;color:#713812!important;-webkit-text-fill-color:#713812!important;font-size:11px;font-weight:750}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-vehicle{display:block;background:none!important;border:0!important;margin-top:7px!important;padding:0!important}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog [data-cab-name]{font-size:19px!important}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog [data-cab-summary]{font-size:13px!important}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog [data-cab-close]{z-index:4!important;opacity:1!important;visibility:visible!important;background:#fffdf9!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;box-shadow:0 3px 12px #14283e55!important}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog select{display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;height:44px!important;margin:4px 0 0!important;border:1px solid #d8cbb5!important;border-radius:10px!important;padding:8px 22px 8px 9px!important;background-color:#fff!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;font:16px system-ui!important;appearance:auto!important}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog :is(input:not([type=checkbox]),textarea){border-radius:10px!important}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog select:focus{outline:2px solid #c96930;outline-offset:1px}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog button[type=submit]{background:linear-gradient(150deg,#fa974c,#bd4d0b)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border-radius:14px!important;box-shadow:0 5px 12px #bb5a2533!important;font-size:13px!important}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-wa{fill:currentColor!important;stroke:none!important}
#hoeCabEnquiryDialog .cab-enquiry-consent input{accent-color:#b85222!important}
@keyframes hoeCabPhoto{from{opacity:0}to{opacity:1}}
@media(max-height:480px){#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-header{min-height:0!important;padding-block:8px!important}#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-photo:not([hidden]){width:100%!important;height:100%!important}#hoeCabEnquiryDialog .cab-category{display:none}}
@media(prefers-reduced-motion:reduce){#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-photo{animation:none!important}}

/* Split hero: opaque text panel, independent image layer and readable foreground. */
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-header{background:#14283e!important;min-height:158px!important;padding:15px 12px 15px 16px!important;box-sizing:border-box!important;isolation:isolate!important}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-header::after{inset:0!important;z-index:1!important;background:linear-gradient(90deg,#14283e 0%,#14283e 49%,#14283ef5 54%,#14283e88 66%,#14283e00 86%)!important;pointer-events:none}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-photo:not([hidden]){inset:0 0 0 auto!important;width:54%!important;height:100%!important;object-fit:cover!important;object-position:65% center!important;z-index:0!important;filter:none!important}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-art{z-index:0!important;opacity:.85!important;width:48%!important;height:auto!important}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-heading-copy{position:relative!important;z-index:2!important;width:59%!important;max-width:calc(100% - 48px)!important;min-width:0!important;overflow-wrap:anywhere!important;text-align:left!important}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-heading-copy :is(h2,strong,p,.cab-kicker){opacity:1!important;visibility:visible!important;text-shadow:none!important}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-kicker{display:flex!important;align-items:center!important;gap:5px!important;color:#ffb27f!important;-webkit-text-fill-color:#ffb27f!important;font:750 10px/1.3 system-ui!important;letter-spacing:.06em!important}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-kicker svg{width:16px!important;height:16px!important;flex:none!important;color:#ffb27f!important}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog #hoeCabEnquiryTitle{color:#f5ecdc!important;-webkit-text-fill-color:#f5ecdc!important;font:800 clamp(18px,5vw,25px)/1.15 system-ui!important;margin:5px 0 7px!important}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-category{background:#f28b45!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;font:750 11px/1.3 system-ui!important}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog [data-cab-name]{color:#ffe8c9!important;-webkit-text-fill-color:#ffe8c9!important;font:800 clamp(17px,4.5vw,21px)/1.18 system-ui!important}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog [data-cab-summary]{color:#f5ecdc!important;-webkit-text-fill-color:#f5ecdc!important;font:600 12px/1.4 system-ui!important;border-left:2px solid #f28b45!important;padding-left:7px!important;margin:5px 0 0!important}
@media(max-width:350px){html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-heading-copy{width:64%!important}html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-kicker{font-size:9px!important}}
@media(max-height:480px){html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-header{min-height:0!important;padding-block:8px!important}}

</style><header class="cab-header"><img class="cab-photo" data-cab-photo alt="" decoding="async" hidden><svg class="cab-art" viewBox="0 0 150 94" aria-hidden="true" focusable="false"><circle class="cab-sun" cx="112" cy="22" r="15" fill="#f28b45"/><path d="M0 94 48 27 76 62 105 39 150 94Z" fill="#6b8290"/><path d="m48 27 16 21-16-7-12 7Z" fill="#f5ecdc"/><path d="M33 94 85 48 150 94Z" fill="#344e65"/><path class="cab-road" d="M110 94c-24-13-35-10-18-24" fill="none" stroke="#f5ecdc" stroke-width="3" stroke-dasharray="5 5"/><g class="cab-cloud" fill="none" stroke="#fff5e6" stroke-width="1.5" stroke-linecap="round"><path d="M9 20h25M17 15h24M57 11h19"/></g></svg><button type="button" data-cab-close aria-label="Close enquiry">×</button><div class="cab-heading-copy"><span class="cab-kicker"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m2 19 7-12 4 7 3-5 6 10H2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg> Himalayan Odyssey</span><h2 id="hoeCabEnquiryTitle">Cab enquiry</h2><span class="cab-category">Private cabs</span><div class="cab-vehicle"><div class="cab-vehicle-text"><strong data-cab-name></strong><p data-cab-summary></p></div></div></div></header><form><div class="cab-progress"><span>Enquiry details</span><span data-cab-progress-label>0% complete</span><div class="cab-progress-track" role="progressbar" aria-label="Required enquiry details completed" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="cab-progress-fill"></div></div></div><div class="cab-fields"><p class="cab-section-title"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="8" r="3.5"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/></svg>Contact details</p><div class="cab-enquiry-grid"><label>Your name<input name="name" autocomplete="name" required minlength="2" maxlength="100" placeholder="Full name"></label><label>WhatsApp number<input name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" required pattern="[6-9][0-9]{9}" maxlength="10" placeholder="10-digit number"></label></div><p class="cab-section-title cab-trip-title"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>Trip details</p><div class="cab-enquiry-grid"><label>Travellers<input name="persons" type="number" min="1" max="100" step="1" value="1" required></label><label>Travel date<input name="travelDate" type="date" required></label><label>Pickup<select name="pickup" required><option value="">Select pickup</option><option value="Shimla">Shimla</option><option value="Chandigarh">Chandigarh</option><option value="Delhi">Delhi</option></select></label><label>Drop<select name="drop" required><option value="">Select drop</option><option value="Shimla">Shimla</option><option value="Chandigarh">Chandigarh</option><option value="Delhi">Delhi</option></select></label><label>Days<input name="days" type="number" min="1" max="60" step="1" value="1" required></label><label>Destination<select name="destination" required><option value="">Select destination</option><option value="Shimla">Shimla</option><option value="Narkanda">Narkanda</option><option value="Spiti Valley">Spiti Valley</option><option value="Kinnaur">Kinnaur</option><option value="Manali">Manali</option><option value="Kasol">Kasol</option><option value="Jibhi">Jibhi</option><option value="Other / on request">Other / on request</option></select></label></div><label>Other requirements (optional)<textarea name="requirements" rows="2" maxlength="500" placeholder="Luggage, route or special requests"></textarea></label><label class="cab-enquiry-consent"><input type="checkbox" name="consent" required> <span>I agree to be contacted about this enquiry.</span></label><input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-10000px;width:1px;height:1px"></div><div class="cab-actions"><button type="submit"><svg class="cab-wa" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2a10 10 0 0 0-8.65 15.02L2 22l5.12-1.33A10 10 0 1 0 12 2Zm0 1.8a8.2 8.2 0 0 1 0 16.4 8.14 8.14 0 0 1-4.3-1.22l-.32-.2-2.83.74.75-2.75-.22-.35A8.2 8.2 0 0 1 12 3.8Zm-3.54 3.4c-.2-.45-.4-.46-.62-.46h-.52c-.18 0-.46.07-.7.33-.24.26-.92.9-.92 2.2s.95 2.57 1.08 2.75c.13.18 1.85 2.97 4.57 4.05 2.26.9 2.72.72 3.21.68.49-.05 1.58-.65 1.8-1.28.22-.63.22-1.17.15-1.28-.07-.11-.25-.18-.52-.32-.26-.13-1.55-.76-1.8-.85-.24-.09-.42-.13-.6.14-.17.27-.68.85-.83 1.03-.15.18-.3.2-.56.07-.26-.02-1.1-.41-2.09-1.3-.78-.7-1.31-1.55-1.47-1.81-.15-.26-.01-.4.12-.53.12-.12.26-.31.4-.46.13-.15.17-.26.26-.44.09-.18.04-.33-.02-.46Z"/></svg>Submit enquiry &amp; continue to WhatsApp</button><p data-cab-status role="status" aria-live="polite"></p></div></form>`;
  const vehicle=button.dataset.hoeCabLabel||"Vehicle",summary=button.dataset.hoeCabSummary||"";
  d.querySelector("[data-cab-name]").textContent=vehicle;
  d.querySelector("[data-cab-summary]").textContent=summary||"Confirm availability and rate";
  // Inline contrast protection against site-wide theme text overrides, including WebKit.
  for(const [selector,color] of [[".cab-kicker","#ffb27f"],["#hoeCabEnquiryTitle","#f5ecdc"],[".cab-category","#14283e"],["[data-cab-name]","#ffe8c9"],["[data-cab-summary]","#f5ecdc"]]){const el=d.querySelector(selector);el.style.setProperty("color",color,"important");el.style.setProperty("-webkit-text-fill-color",color,"important");}
  const photo=d.querySelector("[data-cab-photo]"),cataloguePhoto=button.closest(".cab-card")?.querySelector("img");
  if(cataloguePhoto?.getAttribute("src")){try{const imageUrl=new URL(cataloguePhoto.currentSrc||cataloguePhoto.src,document.baseURI);if(imageUrl.protocol==="https:"||imageUrl.origin===location.origin){photo.addEventListener("load",()=>{photo.hidden=false;},{once:true});photo.addEventListener("error",()=>{photo.hidden=true;},{once:true});photo.src=imageUrl.href;}}catch(_){}}
  document.body.append(d);
  const form=d.querySelector("form"),status=d.querySelector("[data-cab-status]"),submit=form.querySelector("button[type=submit]");
  fetch(SUPABASE_URL+"/rest/v1/destinations?select=title&is_active=eq.true&order=sort_order.asc",{headers:{apikey:SUPABASE_KEY}}).then(async response=>{if(!response.ok)return;const data=await response.json();if(!Array.isArray(data))return;const select=form.elements.destination;for(const item of data){const title=String(item.title||"").trim();if(title&&title.length<=100&&![...select.options].some(o=>o.value.toLowerCase()===title.toLowerCase()))select.add(new Option(title,title),select.options.length-1);}}).catch(()=>{});
  const requiredFields=Array.from(form.querySelectorAll("[required]")),progress=d.querySelector(".cab-progress-track"),progressLabel=d.querySelector("[data-cab-progress-label]"),progressFill=d.querySelector(".cab-progress-fill");
  const updateProgress=()=>{const filled=requiredFields.filter(field=>field.validity.valid&&(field.type==="checkbox"?field.checked:field.value.trim()!=="")).length;const percent=Math.round(filled/requiredFields.length*100);progress.setAttribute("aria-valuenow",String(percent));progressLabel.textContent=percent+"% complete";progressFill.style.width=percent+"%";};
  form.addEventListener("input",updateProgress);form.addEventListener("change",updateProgress);updateProgress();
  const close=()=>{if(d.dataset.pending==="1")return;d.close();button.focus({preventScroll:true});};
  d.querySelector("[data-cab-close]").addEventListener("click",close);
  d.addEventListener("cancel",e=>{if(d.dataset.pending==="1")e.preventDefault();});
  form.addEventListener("submit",async e=>{
    e.preventDefault();if(submit.disabled||!form.reportValidity())return;
    const v=new FormData(form),val=k=>String(v.get(k)||"").trim();
    const name=val("name"),phone=val("phone"),persons=Number(val("persons")),travelDate=val("travelDate"),destination=val("destination"),pickup=val("pickup"),drop=val("drop"),days=val("days");
    const notes=["Service: Cab / sightseeing","Vehicle: "+vehicle,summary,"Starting city: "+pickup,"Drop: "+drop,"Tour days: "+days,"Requirements: "+(val("requirements")||"Not specified")].join("\n");
    const message=["Hello Himalayan Odyssey Expedition,","I have submitted a cab enquiry.","Name: "+name,"WhatsApp: +91 "+phone,"Destination: "+destination,"Travel date: "+travelDate,"Travellers: "+persons,notes].join("\n");
    const url="https://wa.me/919816929669?text="+encodeURIComponent(message);
    submit.disabled=true;d.dataset.pending="1";status.dataset.state="";status.textContent="Saving your enquiry…";
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
    try{
      let channel="unknown",landing=location.pathname;
      try{const a=window.HOEAnalytics?.getAcquisition?.();if(/^(google_business_profile|google_search|bing_search|instagram|facebook|chatgpt|gemini|perplexity|claude|copilot|grok|deepseek|you_ai|tripoto|whatsapp|travel_referral|pinterest|quora|paid_campaign|other_campaign|referral|unknown)$/.test(a?.channel||""))channel=a.channel;if(typeof a?.landing==="string"&&a.landing.length<=100&&/^\/[a-z0-9/_\-.]*$/i.test(a.landing)&&!/\d{7,}/.test(a.landing))landing=a.landing;}catch(_){}
      const response=await fetch(SUPABASE_URL+"/functions/v1/submit-website-enquiry",{method:"POST",signal:controller.signal,headers:{"Content-Type":"application/json",apikey:SUPABASE_KEY},body:JSON.stringify({name,phone,destination,persons,travelDate,budget:0,sourceDetails:"Website lead form · Channel: "+channel+" · Landing: "+landing+" · Enquiry: "+location.pathname+" · Cab enquiry",notes,website:val("website")})});
      const result=await response.json();if(!response.ok||result.saved!==true)throw Error("Save failed");
      status.dataset.state="success";status.textContent="Enquiry saved. Tap Send in WhatsApp to share it.";
      submit.textContent="Enquiry saved";try{if(!val("website"))window.HOEAnalytics?.track("generate_lead",{form_name:"cab_enquiry",page_path:location.pathname,acquisition_channel:channel,acquisition_landing:landing});}catch(_){}
      const link=document.createElement("a");link.href=url;link.dataset.hoeDirect="1";link.textContent="Continue to WhatsApp";status.after(link);
      d.dataset.pending="0";location.href=url;
    }catch(_){status.dataset.state="error";status.textContent="Enquiry could not be saved. Please retry.";submit.disabled=false;}
    finally{clearTimeout(timer);d.dataset.pending="0";}
  });
  d.showModal();
}


const page=document.querySelector("[data-vehicle-name]"),button=page?.querySelector("[data-hoe-cab-enquiry]"),repeat=document.querySelector("[data-repeat-enquiry]");if(!page||!button)return;button.addEventListener("click",()=>openCabEnquiryPopup(button));repeat?.addEventListener("click",()=>button.click());
const refresh=async()=>{try{const res=await fetch(SUPABASE_URL+"/rest/v1/cabs?select=name,model,seating_capacity,daily_price,image_url&published=eq.true&limit=100",{headers:{apikey:SUPABASE_KEY},cache:"no-store"});if(!res.ok)return;const rows=await res.json();if(!Array.isArray(rows))return;const label=x=>x.name==="Traveller"?"Tempo Traveller "+x.seating_capacity+"-seater":x.name;const row=rows.find(x=>label(x)===page.dataset.vehicleName&&String(x.seating_capacity)===page.dataset.vehicleSeats);const note=page.querySelector("[data-rate-note]");if(!row){note.textContent="This vehicle is not currently listed. Contact us about an alternative.";button.disabled=true;if(repeat)repeat.disabled=true;return;}const price=row.daily_price!=null&&Number(row.daily_price)>0?"₹"+Number(row.daily_price).toLocaleString("en-IN"):"On request";page.querySelector("[data-vehicle-rate]").textContent=price;button.dataset.hoeCabSummary="Seating: "+row.seating_capacity+" | Daily rate: "+price;button.dataset.hoeCabLabel=label(row)+(row.model?" ("+row.model+")":"");note.textContent="Current published daily rate; final route quote required. Delhi pickup costs extra.";if(typeof row.image_url==="string"&&row.image_url.startsWith(SUPABASE_URL+"/storage/v1/object/public/cab-photos/")){const image=page.querySelector(".vehicle-image img");const test=new Image();test.onload=()=>{image.src=row.image_url;};test.src=row.image_url;}}catch(_){}};refresh();
})();