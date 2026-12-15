/* ============================================================
 * APP: User Manager — create/remove accounts, switch, change password
 * ============================================================ */
(() => {
  function mountUserMgr(body){
    const list=el('div',{});
    const msg=el('div',{class:'dim',style:'font-size:11px;min-height:18px'});
    const nameI=el('input',{type:'text',placeholder:'username (lowercase)'});
    const dispI=el('input',{type:'text',placeholder:'display name'});
    const passI=el('input',{type:'password',placeholder:'password (min 4)'});
    const iconI=el('input',{type:'text',value:'👤',placeholder:'emoji',style:'width:70px'});
    const createBtn=el('button',{class:'btn primary sm'},'＋ Create account');

    function refresh(){
      list.innerHTML='';
      NX.users.list().forEach(function(u){
        const cur=u.id===NX.users.current();
        const card=el('div',{class:'card',style:'margin-bottom:8px'+(cur?';border-color:var(--accent)':'')},
          el('div',{class:'row'},
            el('span',{style:'font-size:22px'},u.icon),
            el('div',{},el('b',{},u.display),el('div',{class:'dim',style:'font-size:11px'},u.name+(u.admin?' · admin':'')),
              el('div',{class:'dim',style:'font-size:10px'},'since '+new Date(u.created).toLocaleDateString())),
            el('div',{class:'spacer'}),
            cur?el('span',{class:'tag ok'},'current'):el('button',{class:'btn sm',onclick:async function(){
              // switching logs out + reload into target account
              NX.users.login(u.id); NX.toast('User Manager','switched to '+u.display,'ok'); location.reload();
            }},'Switch to')),
          !cur&&!u.builtin?el('div',{class:'row',style:'margin-top:8px'},
            el('button',{class:'btn sm danger',onclick:function(){
              if(!confirm('Delete account '+u.display+' and all its files?')) return;
              try{ NX.users.remove(u.id); NX.toast('User Manager','account deleted','ok'); refresh(); }
              catch(e){ msg.textContent=e.message; }
            }},'🗑 Delete account')):null);
        list.appendChild(card);
      });
    }

    createBtn.addEventListener('click',async function(){
      msg.textContent='creating…';
      try{
        await NX.users.create(nameI.value,dispI.value,passI.value,iconI.value);
        msg.textContent='account created'; nameI.value=''; dispI.value=''; passI.value='';
        refresh();
      }catch(e){ msg.textContent=e.message; }
    });

    const changeOld=el('input',{type:'password',placeholder:'current password'});
    const changeNew=el('input',{type:'password',placeholder:'new password'});
    const changeBtn=el('button',{class:'btn sm'},'Change my password');
    changeBtn.addEventListener('click',async function(){
      try{ await NX.users.setPassword(NX.users.current(),changeOld.value,changeNew.value);
        msg.textContent='password changed'; changeOld.value=''; changeNew.value=''; }
      catch(e){ msg.textContent=e.message; }
    });

    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('div',{class:'row'},el('h3',{html:'👥 User Manager'}),el('div',{class:'spacer'}),
        el('button',{class:'btn sm',onclick:function(){NX.users.logout();}},'🚪 Log out')),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
          'Each account has its own files, settings, achievements and encrypted notes. HONEST: this is OS-style account separation in one browser profile — not network authentication. Anyone with the browser profile can reset localStorage.'),
        msg),
      el('div',{class:'card'},el('h3',{html:'Accounts'}),list),
      el('div',{class:'card'},el('h3',{html:'＋ New account'}),
        el('div',{class:'row'},nameI,dispI,iconI), el('div',{style:'margin-top:8px'},passI),
        el('div',{style:'margin-top:8px'},createBtn)),
      el('div',{class:'card'},el('h3',{html:'🔒 Change password'}),
        el('div',{class:'row'},changeOld,changeNew,changeBtn))));
    refresh();
  }
  NX.apps.usermgr={name:'User Manager',icon:'👥',cat:'Ops',desc:'multi-user accounts & switching',mount:mountUserMgr};
})();
