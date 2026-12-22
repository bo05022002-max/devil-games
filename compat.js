/* 옛날 아이패드용 보충: 브라우저에 없는 기능만 채움. 최신 기기에서는 하는 일이 거의 없음 */
(function(){
'use strict';
var d=document,sup=function(a,b){return !!(window.CSS&&CSS.supports&&CSS.supports(a,b));};
/* 문제가 나면 화면에 보여 줌 (캡처해서 알려 줄 수 있게) */
var shown=false;
window.addEventListener('error',function(e){
  if(shown||!e.message||/ResizeObserver|Script error/.test(e.message))return;shown=true;
  var show=function(){var b=d.createElement('div'),v=(navigator.userAgent.match(/(?:OS|Version|Chrome)[ \/][\d_.]+/g)||[]).join(' ');
    b.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:99999;background:#b91c1c;color:#fff;padding:12px;border-radius:12px;font:16px/1.4 sans-serif;word-break:break-all';
    b.textContent='문제가 생겼어요. 이 화면을 캡처해 주세요: '+e.message+' ('+String(e.filename||'').split('/').slice(-2).join('/')+':'+e.lineno+') '+v;b.onclick=function(){b.parentNode.removeChild(b);};d.body.appendChild(b);};
  if(d.body)show();else d.addEventListener('DOMContentLoaded',show);
});
/* 둥근 네모 (iOS 16 전) */
var C=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;
if(C&&!C.roundRect)C.roundRect=function(x,y,w,h,r){r=Array.isArray(r)?r[0]:r||0;if(w<0){x+=w;w=-w;}if(h<0){y+=h;h=-h;}r=Math.max(0,Math.min(r,w/2,h/2));
  this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath();};
if(!Array.prototype.flat)Array.prototype.flat=function(){return [].concat.apply([],this);};
if(!Array.prototype.flatMap)Array.prototype.flatMap=function(f){return this.map(f).flat();};
if(!Object.fromEntries)Object.fromEntries=function(l){var o={};Array.from(l).forEach(function(e){o[e[0]]=e[1];});return o;};
/* 손가락 입력 (iOS 13 전) */
if(!window.PointerEvent&&'ontouchstart' in window){
  var TY={touchstart:'pointerdown',touchmove:'pointermove',touchend:'pointerup',touchcancel:'pointercancel'};
  ['pointerdown','pointermove','pointerup','pointercancel'].forEach(function(t){var k='_on'+t;
    [Element.prototype,Document.prototype,window].forEach(function(o){Object.defineProperty(o,'on'+t,{configurable:true,get:function(){return this[k]&&this[k].f||null;},
      set:function(f){if(this[k])this.removeEventListener(t,this[k]);var me=this,l=function(e){return f.call(me,e);};l.f=f;this[k]=f?l:null;if(f)this.addEventListener(t,l);}});});});
  ['setPointerCapture','releasePointerCapture'].forEach(function(n){if(!Element.prototype[n])Element.prototype[n]=function(){};});
  Object.keys(TY).forEach(function(t){d.addEventListener(t,function(e){
    var own=false;for(var n=e.target;n&&n!==d;n=n.parentNode)if(n._onpointerdown){own=true;break;}
    for(var i=0;i<e.changedTouches.length;i++){var c=e.changedTouches[i],v=new Event(TY[t],{bubbles:true,cancelable:true}),q={pointerId:c.identifier+2,clientX:c.clientX,clientY:c.clientY,pageX:c.pageX,pageY:c.pageY,pointerType:'touch',isPrimary:i===0,button:0,buttons:1,timeStamp:performance.now()};
      for(var k in q)Object.defineProperty(v,k,{value:q[k]});c.target.dispatchEvent(v);}
    if(own&&t!=='touchend'&&e.cancelable)e.preventDefault();},{capture:true,passive:false});});
}
/* 모양: 비율 고정(iOS 15 전), 칸 사이 간격(iOS 14.5 전) */
var noRatio=!sup('aspect-ratio','1'),noGap=false;
function rules(f){var s='';[].forEach.call(d.querySelectorAll('style'),function(e){s+=e.textContent;});s=s.replace(/\/\*[\s\S]*?\*\//g,'');var m,re=/([^{}]+)\{([^{}]*)\}/g;while((m=re.exec(s)))if(m[1].indexOf('@')<0)f(m[1].trim(),m[2]);}
function start(){
  var t=d.createElement('div');t.style.cssText='display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden';t.appendChild(d.createElement('div'));t.appendChild(d.createElement('div'));d.body.appendChild(t);noGap=t.scrollHeight!==1;d.body.removeChild(t);
  if(noGap){var css='';rules(function(sel,b){var g=/(?:^|;)\s*gap:([^;]+)/.exec(b);if(!g||!/display:\s*(inline-)?flex/.test(b))return;var col=/flex-direction:\s*column(?!-)/.test(b),rev=/flex-direction:\s*column-reverse/.test(b),v=g[1].trim().split(/\s+(?![^(]*\))/),z=col||rev?v[0]:v[v.length-1];
      css+=sel.split(',').map(function(q){return q.trim()+'>*+*';}).join(',')+'{margin-'+(col?'top':rev?'bottom':'left')+':'+z+'}';});
    var st=d.createElement('style');st.textContent=css;d.head.insertBefore(st,d.head.firstChild);}
  if(noRatio){var L=[];rules(function(sel,b){var a=/aspect-ratio:\s*([\d.]+)(?:\s*\/\s*([\d.]+))?/.exec(b);if(a&&!/:(before|after)/.test(sel))L.push([sel,a[1]/(a[2]||1)]);});
    if(L.length){var w=false,fit=function(){w=false;L.forEach(function(r){[].forEach.call(d.querySelectorAll(r[0]),function(e){var n=e.offsetWidth;if(!n)return;var h=Math.round(n/r[1]*10)/10+'px';if(e.style.height!==h)e.style.height=h;});});},ask=function(){if(!w){w=true;requestAnimationFrame(fit);}};
      new MutationObserver(ask).observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','style']});window.addEventListener('resize',ask);window.addEventListener('load',ask);fit();}}
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start);else start();
})();
