// Small sign-in helper shared by the big screen and the phones. Accounts are optional everywhere.
globalThis.TriviaAcct=(()=>{
  const a={on:false,user:null,ready:null};
  const load=()=>globalThis.TriviaAuth?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='/trivia/auth.js';s.onload=ok;s.onerror=no;document.head.append(s)});
  const hasSession=()=>{try{return !!localStorage.getItem('gotrue.user')||/(^|;\s*)nf_jwt=/.test(document.cookie)}catch(e){return false}};
  a.ready=(async()=>{
    try{
      const r=await fetch('/.netlify/identity/settings');if(!r.ok)return a;
      a.on=!!(await r.json()).external;
      // The sign-in library is only downloaded by devices that are signed in. It also keeps the sign-in fresh.
      if(a.on&&hasSession()){await load();a.user=await TriviaAuth.getUser()}
    }catch(e){}
    return a;
  })();
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  a.link=next=>{
    if(!a.on)return'';
    const u='/trivia/account/?next='+encodeURIComponent(next);
    return a.user?`<a class="acct" href="${esc(u)}">Signed in${a.user.name?` as ${esc(a.user.name)}`:''}. See my games</a>`:`<a class="acct" href="${esc(u)}">Sign in to save your games (optional)</a>`;
  };
  return a;
})();
