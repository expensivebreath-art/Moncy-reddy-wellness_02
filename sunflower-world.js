(function(){
 'use strict';
 const $=id=>document.getElementById(id),core=window.MoncyWorldMode,device=matchMedia('(prefers-color-scheme: dark)');
 let dirty=false,saving=false,lastMode='';
 const config=()=>core.normalize(state.preferences?.worldAppearance);
 const fonts={sunlight:['Playfair Display','Cormorant Garamond','Quicksand','Poppins'],moonlight:['Space Grotesk','DM Sans','Montserrat','Playfair Display','Cinzel','Orbitron']};
 function applyFonts(mode){
  const skin=mode==='moonlight'?'space':'bloom',chosen=state.preferences?.themeFonts?.[skin];
  const display=chosen&&chosen!=='Orbitron'?chosen:(document.body.classList.contains('atelier')?'Quicksand':mode==='moonlight'?'Space Grotesk':'Playfair Display');
  const body=['Quicksand','Poppins','Montserrat','Space Grotesk','DM Sans'].includes(display)?display:'DM Sans';
  document.body.style.setProperty('--world-heading','"'+display+'"');document.body.style.setProperty('--world-font','"'+body+'"');
  document.querySelectorAll('[data-font-for]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.fontFor===skin&&button.dataset.font===display)));
 }
 function apply(){
  const cfg=config(),mode=core.resolve(cfg,new Date(),device.matches),skin=mode==='moonlight'?'space':'bloom';
  document.body.classList.add('sunflower-world');document.body.dataset.worldMode=mode;document.body.dataset.skin=skin;document.body.dataset.theme=mode==='moonlight'?'dark':'light';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',mode==='moonlight'?'#101f2b':'#f5eedc');
  document.querySelectorAll('[data-world-select]').forEach(button=>{const selected=button.dataset.worldSelect===cfg.mode;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));button.disabled=saving;});
  const automatic=document.querySelector('[data-world-select=auto] span');if(automatic)automatic.textContent='Auto';
  if(!dirty&&$('worldMode')){$('worldMode').value=cfg.mode;$('worldSunlightAt').value=cfg.sunlightAt;$('worldMoonlightAt').value=cfg.moonlightAt;}
  $('worldSchedule')?.classList.toggle('hidden',($('worldMode')?.value||cfg.mode)!=='auto');
  const zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'device local time';
  if($('worldModeStatus'))$('worldModeStatus').textContent=(cfg.mode==='auto'?`Automatic by time · Sunlight ${cfg.sunlightAt}–${cfg.moonlightAt}`:cfg.mode==='system'?'Following this device’s appearance':`Always ${mode==='sunlight'?'Sunlight':'Moonlight'}`)+` · ${mode==='sunlight'?'Sunlight':'Moonlight'} now · ${zone}`;
  const greeting=document.querySelector('#home .welcome h1');if(greeting&&!document.body.classList.contains('atelier'))greeting.textContent=mode==='moonlight'?'A gentle night, Moncy':'Your little world, Moncy';
  applyFonts(mode);window.applyThemeCursor?.();
  if(lastMode!==mode){lastMode=mode;window.dispatchEvent(new CustomEvent('moncy-world-mode',{detail:{mode}}));}
 }
 async function saveAppearance(next){
  if(saving)return false;
  const old=state.preferences.worldAppearance;state.preferences.worldAppearance=next;saving=true;apply();
  try{
   if(await saveState()===false){if(old===undefined)delete state.preferences.worldAppearance;else state.preferences.worldAppearance=old;return false;}
   dirty=false;if($('worldModeError'))$('worldModeError').textContent='';toast('Appearance saved.');return true;
  }finally{saving=false;apply();}
 }
 function logo(data){document.querySelectorAll('.site-brand-logo').forEach(img=>img.src=data);if($('customLogoPreview'))$('customLogoPreview').src=data;if($('siteFavicon'))$('siteFavicon').href=data;}
 function init(){
  document.body.classList.add('sunflower-world');
  const switcher=document.querySelector('.theme-switch');switcher.innerHTML='<button type="button" class="theme-choice" data-world-select="sunlight" aria-pressed="false">☀ <span>Sunlight</span></button><button type="button" class="theme-choice" data-world-select="moonlight" aria-pressed="false">☾ <span>Moonlight</span></button><button type="button" class="theme-choice" data-world-select="auto" aria-pressed="false">◷ <span>Auto</span></button>';
  document.querySelectorAll('[data-world-select]').forEach(button=>button.addEventListener('click',()=>{saveAppearance({...config(),mode:button.dataset.worldSelect});}));
  $('worldAppearanceForm').addEventListener('input',()=>{dirty=true;});$('worldMode').addEventListener('change',()=>{dirty=true;$('worldSchedule').classList.toggle('hidden',$('worldMode').value!=='auto');});
  $('worldAppearanceForm').addEventListener('submit',async event=>{
   event.preventDefault();const day=$('worldSunlightAt').value,night=$('worldMoonlightAt').value;
   if(core.minutes(day)===null||core.minutes(night)===null||day===night){$('worldModeError').textContent='Choose two different, valid start times.';return;}
   const button=$('saveWorldAppearance');button.disabled=true;try{await saveAppearance({mode:$('worldMode').value,sunlightAt:day,moonlightAt:night});}finally{button.disabled=false;}
  });
  document.querySelectorAll('[data-font-theme]').forEach(button=>button.addEventListener('click',()=>{
   document.querySelectorAll('[data-font-panel]').forEach(panel=>panel.classList.toggle('hidden',panel.dataset.fontPanel!==button.dataset.fontTheme));
   document.querySelectorAll('[data-font-theme]').forEach(tab=>tab.setAttribute('aria-pressed',String(tab===button)));
  }));
  document.querySelectorAll('[data-font-for]').forEach(button=>{
   button.querySelector('.font-sample')?.style.setProperty('font-family','"'+button.dataset.font+'"','important');
   button.addEventListener('click',async()=>{state.preferences.themeFonts=state.preferences.themeFonts||{};const key=button.dataset.fontFor,old=state.preferences.themeFonts[key];state.preferences.themeFonts[key]=button.dataset.font;
    if(await saveState()===false){if(old===undefined)delete state.preferences.themeFonts[key];else state.preferences.themeFonts[key]=old;apply();return;}apply();toast('Font saved.');});
  });
  if(state.profile?.customLogo)logo(state.profile.customLogo);
  $('customLogoInput')?.addEventListener('change',async event=>{
   const file=event.target.files?.[0];if(!file)return;
   if(file.size>800*1024||!/^image\/(png|jpeg|webp|svg\+xml)$/.test(file.type)){toast('Choose a PNG, JPG, WebP, or SVG under 800 KB.');event.target.value='';return;}
   const reader=new FileReader();reader.onload=async()=>{const old=state.profile.customLogo;state.profile.customLogo=String(reader.result);if(await saveState()===false){if(old===undefined)delete state.profile.customLogo;else state.profile.customLogo=old;return;}logo(state.profile.customLogo);toast('Website logo updated.');};reader.readAsDataURL(file);
  });
  $('resetCustomLogo')?.addEventListener('click',async()=>{const old=state.profile.customLogo;delete state.profile.customLogo;if(await saveState()===false){if(old!==undefined)state.profile.customLogo=old;return;}logo('assets/moncy-wellness-logo.svg');});
  window.applyMoncySkin=()=>apply();
  const render=window.renderAll;window.renderAll=function(){render.apply(this,arguments);apply();if(state.profile?.customLogo)logo(state.profile.customLogo);};
  setInterval(apply,30000);device.addEventListener?.('change',apply);document.addEventListener('visibilitychange',()=>{if(!document.hidden)apply();});window.addEventListener('focus',apply);apply();
 }
 window.MoncyWorld={apply,getMode:()=>core.resolve(config(),new Date(),device.matches)};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
