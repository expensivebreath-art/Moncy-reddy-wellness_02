/* Time rules are pure; automatic appearance never writes wellness records. */
(function(root){
 'use strict';
 const modes=['sunlight','moonlight','auto','system'];
 function minutes(value){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(value||''))return null;const [h,m]=value.split(':').map(Number);return h*60+m;}
 function normalize(value={}){return {mode:modes.includes(value?.mode)?value.mode:'auto',sunlightAt:minutes(value?.sunlightAt)!==null?value.sunlightAt:'07:00',moonlightAt:minutes(value?.moonlightAt)!==null?value.moonlightAt:'19:00'};}
 function resolve(value,date=new Date(),deviceDark=false){const config=normalize(value);if(config.mode==='system')return deviceDark?'moonlight':'sunlight';if(config.mode!=='auto')return config.mode;
  let day=minutes(config.sunlightAt),night=minutes(config.moonlightAt);if(day===night){day=420;night=1140;}
  const now=date.getHours()*60+date.getMinutes();return (day<night?now>=day&&now<night:now>=day||now<night)?'sunlight':'moonlight';
 }
 root.MoncyWorldMode={normalize,resolve,minutes};
})(typeof window==='undefined'?globalThis:window);
