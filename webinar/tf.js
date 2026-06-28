/* ============================================================
   Typeform-style application form — vanilla replica.
   Renders into #tfApp. One question per screen, keyboard-driven,
   slide+fade transitions, progress bar, nav arrows.
   ============================================================ */
(function(){
  "use strict";
  var ROOT = document.getElementById('tfApp');
  if(!ROOT) return;
  ROOT.classList.add('tf-form');

  /* ---- icons ---- */
  var I = {
    arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M12 6l6 6-6 6"/></svg>',
    check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
    chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 15l-6-6-6 6"/></svg>',
    down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    warn:'<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M12 2L1 21h22L12 2zm0 6l.9 8h-1.8L12 8zm0 10.2a1.1 1.1 0 100 2.2 1.1 1.1 0 000-2.2z"/></svg>'
  };

  /* ---- countries (US default) ---- */
  var COUNTRIES = [
    {n:'United States',d:'+1',f:'🇺🇸'},
    {n:'United Kingdom',d:'+44',f:'🇬🇧'},
    {n:'Canada',d:'+1',f:'🇨🇦'},
    {n:'Australia',d:'+61',f:'🇦🇺'},
    {n:'Ireland',d:'+353',f:'🇮🇪'},
    {n:'New Zealand',d:'+64',f:'🇳🇿'},
    {n:'United Arab Emirates',d:'+971',f:'🇦🇪'},
    {n:'India',d:'+91',f:'🇮🇳'},
    {n:'South Africa',d:'+27',f:'🇿🇦'},
    {n:'Singapore',d:'+65',f:'🇸🇬'},
    {n:'Germany',d:'+49',f:'🇩🇪'},
    {n:'Netherlands',d:'+31',f:'🇳🇱'},
    {n:'France',d:'+33',f:'🇫🇷'},
    {n:'Spain',d:'+34',f:'🇪🇸'}
  ];

  /* ---- questions ---- */
  var Q = [
    {id:'contact', type:'contact', title:'Can we get your contact details?',
      description:'We will not share your details with any 3rd parties.',
      fields:[
        {name:'first', label:'First name', placeholder:'Jane', kind:'text'},
        {name:'last',  label:'Last name',  placeholder:'Smith', kind:'text'},
        {name:'phone', label:'Phone number', placeholder:'(201) 555-0123', kind:'phone'},
        {name:'email', label:'Email', placeholder:'name@example.com', kind:'email'}
      ]},
    {id:'closing', type:'choice', title:'Are you already closing?',
      description:'All your information is protected',
      options:[{k:'A',v:'Yes',alt:'Y'},{k:'B',v:'No',alt:'N'}]},
    {id:'why', type:'longtext', title:'Why remote closing out of every other form of making money online?'},
    {id:'willing', type:'longtext', title:'Are you willing to invest time, effort and capital to start remote closing?',
      description:'Please be specific'},
    {id:'start', type:'choice', title:'When are you looking to start?',
      options:[{k:'A',v:'Immediately'},{k:'B',v:'Within 30 days'},{k:'C',v:'Within 90 days'},{k:'D',v:'Just exploring for now'}]}
  ];

  var TOTAL = Q.length;
  var answers = {};
  var idx = 0, prevIdx = -1, busy = false;
  var screens = [];

  function h(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TRANS = reduce ? 'opacity .2s ease' : 'opacity .42s var(--tf-e), transform .42s var(--tf-e)';

  /* ---- build screens ---- */
  Q.forEach(function(q,i){ screens.push(buildQuestion(q,i)); });
  var endScreen = buildEnding(); screens.push(endScreen);
  screens.forEach(function(s){ ROOT.appendChild(s); });

  var progress = h('div','tf-progress'); var fill = h('span','tf-fill'); progress.appendChild(fill);
  var nav = h('div','tf-nav');
  var upBtn = h('button','tf-up',I.up); upBtn.type='button'; upBtn.setAttribute('aria-label','Previous question');
  var downBtn = h('button','tf-down',I.down); downBtn.type='button'; downBtn.setAttribute('aria-label','Next question');
  nav.appendChild(upBtn); nav.appendChild(downBtn);
  var powered = h('a','tf-powered','<span class="tf-logo">T</span>Powered by <b>Typeform</b>');
  powered.href='https://www.typeform.com'; powered.target='_blank'; powered.rel='noopener noreferrer';
  ROOT.appendChild(progress); ROOT.appendChild(nav); ROOT.appendChild(powered);

  upBtn.addEventListener('click', function(){ go(-1); });
  downBtn.addEventListener('click', function(){ advance(); });
  ROOT.addEventListener('keydown', onKey);
  document.addEventListener('click', function(e){ if(!e.target.closest('.tf-country')) closeMenus(); });

  show(0, 1, true);

  /* =========================================================
     builders
     ========================================================= */
  function counter(i){ return (i+1)+' <span class="tf-counter-arrow">'+I.arrow+'</span>'; }

  function head(q,i,block){
    block.appendChild(h('div','tf-counter', counter(i)));
    block.appendChild(h('h2','tf-title', q.title));
    if(q.description) block.appendChild(h('p','tf-desc', q.description));
  }

  function buildQuestion(q,i){
    var screen = h('div','tf-screen'); screen.dataset.i = i;
    var pad = h('div','tf-pad'); var block = h('div','tf-block');
    head(q,i,block);
    var control = h('div','tf-control');
    if(q.type==='choice') buildChoice(q,i,control,screen);
    else if(q.type==='longtext') buildText(q,i,control,true);
    else if(q.type==='contact') buildContact(q,i,control);
    block.appendChild(control);
    pad.appendChild(block); screen.appendChild(pad);
    return screen;
  }

  function buildChoice(q,i,control){
    var list = h('div','tf-options');
    q.options.forEach(function(o){
      var b = h('button','tf-option');
      b.type='button'; b.dataset.key=o.k; if(o.alt) b.dataset.alt=o.alt; b.dataset.val=o.v;
      b.innerHTML = '<span class="tf-badge">'+o.k+'</span><span class="tf-label">'+o.v+'</span>'+
        '<span class="tf-ocheck">'+I.check+'</span>';
      b.addEventListener('click', function(){ selectOption(b, true); });
      list.appendChild(b);
    });
    control.appendChild(list);
  }

  function buildText(q,i,control,isLong){
    var ta = h('textarea','tf-textarea');
    ta.rows = 1; ta.placeholder = 'Type your answer here...'; ta.setAttribute('aria-label', q.title);
    autoGrow(ta);
    ta.addEventListener('input', function(){ autoGrow(ta); clearBad(ta); });
    control.appendChild(ta);
    var actions = h('div','tf-actions');
    var ok = okButton(); actions.appendChild(ok);
    var hint = h('span','tf-hint','<span class="tf-key">Shift ⇧</span> + <span class="tf-key">Enter ↵</span> to make a line break');
    actions.appendChild(hint);
    control.appendChild(actions);
    var err = h('div','tf-err-msg'); err.hidden=true; err.innerHTML = I.warn+'<span></span>'; control.appendChild(err);
    ok.addEventListener('click', advance);
  }

  function buildContact(q,i,control){
    q.fields.forEach(function(f){
      var field = h('div','tf-field');
      field.appendChild(h('label','tf-flabel', f.label));
      if(f.kind==='phone'){
        var row = h('div','tf-phone');
        row.appendChild(buildCountry());
        var inp = h('input','tf-input'); inp.type='tel'; inp.placeholder=f.placeholder; inp.dataset.name=f.name; inp.inputMode='tel';
        inp.addEventListener('input', function(){ clearBad(inp); });
        row.appendChild(inp); field.appendChild(row);
      } else {
        var input = h('input','tf-input');
        input.type = f.kind==='email' ? 'email' : 'text';
        input.placeholder = f.placeholder; input.dataset.name=f.name; input.dataset.kind=f.kind;
        if(f.kind==='email'){ input.autocapitalize='off'; input.spellcheck=false; }
        input.addEventListener('input', function(){ clearBad(input); });
        field.appendChild(input);
      }
      control.appendChild(field);
    });
    var actions = h('div','tf-actions');
    var ok = okButton(); actions.appendChild(ok);
    actions.appendChild(h('span','tf-hint','press <span class="tf-key">Enter ↵</span>'));
    control.appendChild(actions);
    var err = h('div','tf-err-msg'); err.hidden=true; err.innerHTML = I.warn+'<span></span>'; control.appendChild(err);
    ok.addEventListener('click', advance);
  }

  function buildCountry(){
    var c = COUNTRIES[0];
    var btn = h('button','tf-country');
    btn.type='button'; btn.dataset.dial=c.d;
    btn.innerHTML = '<span class="tf-flag">'+c.f+'</span><span class="tf-dial">'+c.d+'</span><span class="tf-chev">'+I.chev+'</span>';
    var menu = h('div','tf-ccmenu'); menu.hidden=true;
    var search = h('div','tf-ccsearch','<input type="text" placeholder="Search" aria-label="Search country">');
    menu.appendChild(search);
    var listWrap = h('div','tf-cclist');
    function renderList(filter){
      listWrap.innerHTML='';
      COUNTRIES.filter(function(co){ return !filter || (co.n+' '+co.d).toLowerCase().indexOf(filter.toLowerCase())>-1; })
        .forEach(function(co){
          var it = h('div','tf-ccitem','<span class="tf-flag">'+co.f+'</span><span>'+co.n+'</span><span class="tf-ccd">'+co.d+'</span>');
          it.addEventListener('click', function(e){
            e.stopPropagation();
            btn.dataset.dial=co.d;
            btn.querySelector('.tf-flag').textContent=co.f;
            btn.querySelector('.tf-dial').textContent=co.d;
            closeMenus();
          });
          listWrap.appendChild(it);
        });
    }
    renderList('');
    menu.appendChild(listWrap);
    btn.appendChild(menu);
    btn.addEventListener('click', function(e){
      e.stopPropagation();
      var open = !menu.hidden; closeMenus();
      if(!open){ menu.hidden=false; var s=search.querySelector('input'); s.value=''; renderList(''); setTimeout(function(){s.focus();},0); }
    });
    search.querySelector('input').addEventListener('input', function(){ renderList(this.value); });
    search.querySelector('input').addEventListener('click', function(e){ e.stopPropagation(); });
    return btn;
  }

  function buildEnding(){
    var screen = h('div','tf-screen tf-end');
    var pad = h('div','tf-pad'); var block = h('div','tf-block');
    block.appendChild(h('div','tf-endcheck', I.check));
    block.appendChild(h('h2','tf-title','Thanks, your application is in.'));
    block.appendChild(h('p','tf-desc',"We'll review it and reach out if it's a fit. Keep an eye on your inbox."));
    pad.appendChild(block); screen.appendChild(pad);
    return screen;
  }

  function okButton(){ var b=h('button','tf-ok','OK <span>'+I.check+'</span>'); b.type='button'; return b; }

  /* =========================================================
     interaction
     ========================================================= */
  function autoGrow(ta){ ta.style.height='auto'; ta.style.height=Math.max(ta.scrollHeight, parseInt(getComputedStyle(ta).lineHeight,10))+'px'; }
  function clearBad(el){ el.classList.remove('tf-bad'); var err=el.closest('.tf-control'); if(err){var m=err.querySelector('.tf-err-msg'); if(m) m.hidden=true;} }
  function closeMenus(){ ROOT.querySelectorAll('.tf-ccmenu').forEach(function(m){ m.hidden=true; }); }

  function selectOption(btn, auto){
    var list = btn.parentNode;
    list.querySelectorAll('.tf-option').forEach(function(o){ o.classList.remove('tf-sel'); });
    btn.classList.add('tf-sel');
    answers[Q[idx].id] = btn.dataset.val;
    if(auto && !busy){ busy=true; setTimeout(function(){ busy=false; go(1); }, reduce?120:340); }
  }

  function showErr(control, input, msg){
    if(input) input.classList.add('tf-bad');
    var m = control.querySelector('.tf-err-msg');
    if(m){ m.querySelector('span').textContent = msg; m.hidden=false; }
  }

  function validate(i){
    var q = Q[i], scr = screens[i];
    if(q.type==='choice'){
      var sel = scr.querySelector('.tf-option.tf-sel');
      if(!sel){ return false; } // require a pick (selecting auto-advances; clicking nav without pick blocks)
      answers[q.id] = sel.dataset.val; return true;
    }
    if(q.type==='longtext'){
      var ta = scr.querySelector('.tf-textarea'); var control = scr.querySelector('.tf-control');
      if(!ta.value.trim()){ showErr(control, ta, 'Please fill this in.'); return false; }
      answers[q.id] = ta.value.trim(); return true;
    }
    if(q.type==='contact'){
      var control2 = scr.querySelector('.tf-control');
      var inputs = [].slice.call(scr.querySelectorAll('.tf-input'));
      var firstBad = null, msg = 'Please fill this in.';
      var rec = {};
      inputs.forEach(function(inp){
        var val = inp.value.trim(); var name = inp.dataset.name;
        if(!val){ if(!firstBad){firstBad=inp;} inp.classList.add('tf-bad'); }
        else if(inp.dataset.kind==='email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)){
          if(!firstBad){firstBad=inp; msg="Hmm... that doesn't look like an email address.";} inp.classList.add('tf-bad');
        } else { rec[name] = (name==='phone'? (scr.querySelector('.tf-country').dataset.dial+' ') : '') + val; }
      });
      if(firstBad){ showErr(control2, null, msg); firstBad.focus(); return false; }
      answers[q.id] = rec; return true;
    }
    return true;
  }

  function advance(){ if(idx>=TOTAL){return;} if(validate(idx)) go(1); }

  function go(delta){
    if(busy && delta>0){ /* allow */ }
    var n = idx + delta;
    if(n < 0) return;
    if(n > TOTAL) return;
    show(n, delta>0?1:-1, false);
  }

  function show(i, dir, instant){
    prevIdx = idx; idx = i;
    var enter = screens[i], leave = (prevIdx>=0 && prevIdx!==i) ? screens[prevIdx] : null;
    // progress + chrome
    fill.style.width = (((i+1)/(TOTAL+1))*100) + '%';
    upBtn.disabled = (i===0);
    var isEnd = (i>=TOTAL);
    nav.style.display = isEnd ? 'none' : 'flex';
    downBtn.disabled = false;

    if(instant){
      enter.style.transition='none'; enter.style.visibility='visible'; enter.style.opacity='1'; enter.style.transform='none';
    } else {
      enter.style.transition='none';
      enter.style.visibility='visible'; enter.style.opacity='0';
      enter.style.transform = reduce ? 'none' : ('translateY('+(dir<0?-42:42)+'px)');
      void enter.offsetWidth;
      enter.style.transition=TRANS; enter.style.opacity='1'; enter.style.transform='none';
      if(leave){
        leave.style.transition=TRANS; leave.style.opacity='0';
        if(!reduce) leave.style.transform='translateY('+(dir<0?42:-42)+'px)';
        (function(l){ setTimeout(function(){ if(idx!==Array.prototype.indexOf.call(screens,l)){ l.style.visibility='hidden'; l.style.transition='none'; l.style.transform='none'; } }, 460); })(leave);
      }
    }
    if(isEnd){ try{ document.dispatchEvent(new CustomEvent('tf:submit',{detail:answers})); }catch(e){} if(window.console) console.log('[application] answers:', answers); }
    setTimeout(function(){ focusScreen(i); }, instant?0:160);
  }

  function focusScreen(i){
    var scr = screens[i];
    var first = scr.querySelector('.tf-input, .tf-textarea');
    if(first){ try{ first.focus({preventScroll:true}); }catch(e){ first.focus(); } }
  }

  function onKey(e){
    if(idx>=TOTAL) return;
    var q = Q[idx], t = e.target;
    // country search: don't hijack
    if(t && t.closest && t.closest('.tf-ccsearch')){ if(e.key==='Escape'){ closeMenus(); } if(e.key==='Enter'){ e.preventDefault(); } return; }
    if(e.key==='Escape'){ closeMenus(); return; }

    if(e.key==='Enter'){
      if(t && t.tagName==='TEXTAREA' && e.shiftKey) return; // newline
      e.preventDefault();
      if(q.type==='contact' && t && t.classList.contains('tf-input')){
        var inputs = [].slice.call(screens[idx].querySelectorAll('.tf-input'));
        var pos = inputs.indexOf(t);
        if(pos>-1 && pos<inputs.length-1){ inputs[pos+1].focus(); return; }
      }
      advance();
      return;
    }
    if(q.type==='choice' && !e.metaKey && !e.ctrlKey && !e.altKey){
      var k = (e.key||'').toUpperCase();
      var opt = screens[idx].querySelector('.tf-option[data-key="'+k+'"]') ||
                screens[idx].querySelector('.tf-option[data-alt="'+k+'"]');
      if(opt){ e.preventDefault(); selectOption(opt, true); }
    }
  }
})();
