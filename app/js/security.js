/* ============================================================
 * NexHigh — security hardening + Proton VPN recommendation
 * ============================================================ */
(() => {
  document.addEventListener('DOMContentLoaded', function(){
    document.querySelectorAll('input').forEach(function(i){ i.setAttribute('autocomplete','off'); });

    var KEY='nxh.security.protonSuggested';
    var tries=0;
    var timer=setInterval(function(){
      tries++;
      var d=document.getElementById('desktop');
      if(!d || d.classList.contains('hidden')){
        if(tries>60) clearInterval(timer);   // ~30s max
        return;
      }
      clearInterval(timer);
      if(localStorage.getItem(KEY)) return;
      try{ localStorage.setItem(KEY,'1'); }catch(e){}

      var box=el('div',{class:'sec-popup'},
        el('div',{class:'row'},el('span',{style:'font-size:24px'},'🛡'),el('b',{},'Stay private with Proton VPN')),
        el('div',{style:'font-size:12px;line-height:1.6;margin-top:8px;color:var(--txt-dim)'},
          'NexHigh has real recon and forensics tools. Protect your traffic with a real VPN tunnel — Proton VPN raises it on the host; this OS can detect it and route its embedded browser through a proxy with a kill switch.'),
        el('div',{class:'row',style:'margin-top:12px'},
          el('button',{class:'btn primary sm',onclick:function(){ box.remove(); NX.open('protonvpn'); }},'Open Proton VPN setup'),
          el('button',{class:'btn sm',onclick:function(){box.remove();}},'Maybe later')));
      document.body.appendChild(box);
      setTimeout(function(){ if(box.parentNode) box.remove(); },25000);
    },500);
  });
})();