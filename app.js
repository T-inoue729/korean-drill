const $=s=>document.querySelector(s),KEY='korean-drill-v1',app=$('#app');
let st={};try{st=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){st={}}
st.cfg=Object.assign({rate:.8,kana:1,mode:'p'},st.cfg);st.miss=st.miss||{};st.s=st.s||{};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const sh=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const tts='speechSynthesis'in window,SR=window.SpeechRecognition||window.webkitSpeechRecognition;let tok=0;const hooks=[];
const voice=()=>{const v=tts?speechSynthesis.getVoices().filter(x=>/^ko/i.test(x.lang)):[];return v.find(x=>x.localService)||v[0]};
const say=(t,rate)=>new Promise(res=>{if(!tts)return res();speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';const v=voice();if(v)u.voice=v;u.rate=rate;u.onend=u.onerror=()=>res();speechSynthesis.speak(u)});
const stop=()=>{tok++;hooks.splice(0).forEach(f=>f());tts&&speechSynthesis.cancel()};
const acc=k=>{const z=st.s[k];return z&&z.n?`平均 ${Math.round(z.sum/z.n)}点（${z.n}回）`:'未挑戦'};
const hg=s=>s.replace(/[^\uAC00-\uD7A3]/g,'');
function lc(a,b){const d=[];for(let i=0;i<=a.length;i++)d[i]=Array(b.length+1).fill(0);
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=a[i-1]===b[j-1]?d[i-1][j-1]+1:Math.max(d[i-1][j],d[i][j-1]);return d[a.length][b.length]}
const sim=(a,b)=>{a=hg(a);b=hg(b);return a&&b?Math.round(100*lc(a,b)/Math.max(a.length,b.length)):0};
// 音声認識（韓国語）。使えなければ null、聞き取れなければ []
function listen(){return new Promise(res=>{if(!SR)return res(null);let t=[],r;try{r=new SR()}catch(e){return res(null)}
 r.lang='ko-KR';r.maxAlternatives=3;r.onresult=e=>{t=[...e.results[0]].map(a=>a.transcript)};r.onend=()=>res(t);r.onerror=()=>res(t);
 try{r.start()}catch(e){return res(null)}setTimeout(()=>{try{r.stop()}catch(e){}},6000)})}
function home(){stop();const c=st.cfg,nm=Object.keys(st.miss).length;
 app.innerHTML=`<h1>韓国語ゼロから<small>聞いて、まねて、日常会話をひとこと言えるように</small></h1>${tts&&voice()?'':'<p class="exp b">韓国語の音声が見つかりません。端末の設定（テキスト読み上げ）で韓国語の音声を追加してください。</p>'}
 <div class="set">モード <select id="md"><option value="p" ${c.mode=='p'?'selected':''}>練習（聞く→まねる）</option><option value="q" ${c.mode=='q'?'selected':''}>クイズ（聞き取り）</option></select>　速度 <select id="rt">${[.6,.7,.8,.9,1].map(r=>`<option ${r==c.rate?'selected':''}>${r}</option>`).join('')}</select><br><label><input type="checkbox" id="ka" ${c.kana?'checked':''}> カタカナ読みを表示</label>　<a href="#" id="tp">韓国語のコツ</a>　<a href="#" id="tst">音声テスト</a></div>
 <div class="menu"><button class="card" id="hc"><b>はじめに：ハングル文字表</b><span>母音・子音を聞いて覚える（タップで発音）</span><em>読めなくても大丈夫</em></button><button class="card" id="hq"><b>ハングル聞き取りクイズ</b><span>音を聞いて、正しい文字を選ぶ</span><em>${acc('hq')}</em></button>${STG.map(g=>`<button class="card" data-g="${g[0]}"><b>ステージ${g[0]}：${g[1]}</b><span>${g[2]}</span><em>${acc(c.mode+g[0])}　${DATA.filter(d=>d.s===g[0]).length}文</em></button>`).join('')}<button class="card" id="rv" ${nm?'':'disabled'}><b>苦手の復習</b><span>70点未満・不正解の文だけ</span><em>${nm?nm+'文が復習待ち':'復習する文はありません'}</em></button></div>
 <p class="foot">※ カタカナ読みは目安です。音声をよく聞いてまねしましょう。発音判定は音声認識を使います（端末により通信が必要）。</p><p class="foot"><a href="#" id="rs">記録をリセット</a></p>`;
 const cf=()=>{c.mode=$('#md').value;c.rate=+$('#rt').value;c.kana=+$('#ka').checked;save();home()};['md','rt','ka'].forEach(i=>$('#'+i).onchange=cf);
 $('#tst').onclick=e=>{e.preventDefault();say('안녕하세요.',c.rate)};
 $('#tp').onclick=e=>{e.preventDefault();app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>韓国語のコツ</span></div><h1>韓国語のコツ</h1>${TIPS.map(t=>`<div class="rv">${t}</div>`).join('')}`;$('#bk').onclick=e=>{e.preventDefault();home()}};
 $('#hc').onclick=()=>chart();$('#hq').onclick=hquiz;document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>run(+b.dataset.g));$('#rv').onclick=()=>run(0,1);
 $('#rs').onclick=e=>{e.preventDefault();if(confirm('記録を消しますか？')){st={cfg:c,miss:{},s:{}};save();home()}}}
function run(stg,rv){const c=st.cfg,mode=c.mode;stop();
 let L=DATA.filter(d=>rv?st.miss[d.id]:d.s===stg);if(!L.length)return home();L=(rv||mode==='q'?sh(L):L).slice(0,8);
 const my=tok,alive=()=>my===tok;let i=0,ok=0;const ng=[];
 const rec=(d,sc)=>{const k=mode+d.s,z=st.s[k]=st.s[k]||{n:0,sum:0};z.n++;z.sum+=sc;sc<70?st.miss[d.id]=1:delete st.miss[d.id];save()};
 const head=()=>`<div class="bar"><a href="#" id="bk">← 戻る</a><span>${stg?'ステージ'+stg:'復習'}　${i+1} / ${L.length}</span></div>`;
 const nxt=()=>`<button class="next">${i+1<L.length?'次へ':'結果を見る'}</button>`;
 const go=()=>{$('.next').onclick=()=>{i++;item()}};
 const item=()=>{if(!alive())return;if(i>=L.length)return end();const d=L[i];mode==='q'?qz(d):pr(d)};
 const pr=async d=>{
  app.innerHTML=head()+`<div class="q"><div class="ko">${d.k}</div>${c.kana?`<div class="ka">${d.y}</div>`:''}<div>${d.j}</div><small style="text-align:left">${d.e}</small></div><button class="play" id="p1">▶ 聞く</button><button class="play" id="p2">▶ ゆっくり</button><button class="play" id="p3">🎤 声に出す</button><div id="fb" aria-live="polite"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();stop();home()};$('#p1').onclick=()=>say(d.k,c.rate);$('#p2').onclick=()=>say(d.k,.6);
  const fin=(sc,msg)=>{rec(d,sc);sc>=70?ok++:ng.push(d);$('#fb').innerHTML=`<div class="exp ${sc>=70?'g':'b'}">${msg}</div>${nxt()}`;go()};
  $('#p3').onclick=async()=>{const fb=$('#fb');fb.innerHTML='<div class="exp g">🎤 お手本のあとに、声に出してください…（6秒）</div>';const r=await listen();if(!alive())return;
   if(r===null){fb.innerHTML=`<div class="exp b">この端末は音声認識に未対応です。自分で判定してください。</div><div class="row"><button class="play" id="ok">言えた</button><button id="ag">もう一度</button></div>`;$('#ok').onclick=()=>fin(100,'よくできました！');$('#ag').onclick=()=>{fb.innerHTML=''};return}
   if(!r.length){fb.innerHTML='<div class="exp b">声を認識できませんでした。もう一度、はっきり話してみましょう。</div>';return}
   const b=Math.max(...r.map(t=>sim(t,d.k)));fin(b,`認識結果：${r[0]}<br>一致度 ${b}点　${b>=70?'いい発音です！':'もう一度、「ゆっくり」を聞いてまねしてみましょう。'}`)};
  await say(d.k,c.rate)};
 const qz=async d=>{const A=i%2===0,opts=sh([d,...sh(DATA.filter(x=>x.id!==d.id&&x.j!==d.j)).slice(0,3)]);
  app.innerHTML=head()+`<div class="q">${A?'<span id="stt">🔊 聞いて、意味を選んでください</span>':`<div>${d.j}</div><small style="text-align:left">韓国語はどれ？</small>`}</div>${A?'<button class="play" id="pl">▶ もう一度聞く</button>':''}<div class="ch" id="cc">${opts.map((x,j)=>`<button data-j="${j}">${'ABCD'[j]}. ${A?x.j:x.k+'<br><small>'+x.y+'</small>'}</button>`).join('')}</div><div id="fb" aria-live="polite"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();stop();home()};if(A)$('#pl').onclick=()=>say(d.k,c.rate);
  document.querySelectorAll('#cc button').forEach(b=>b.onclick=()=>{const g=opts[+b.dataset.j]===d;document.querySelectorAll('#cc button').forEach((x,k)=>{x.disabled=true;if(opts[k]===d)x.classList.add('ok');else if(x===b)x.classList.add('ng')});
   rec(d,g?100:0);g?ok++:ng.push(d);$('#fb').innerHTML=`<div class="exp ${g?'g':'b'}"><b>${g?'正解！':'不正解'}</b><br><b>${d.k}</b>　${d.y}<br>${d.j}　${d.e}</div><button class="play" id="rp">▶ 聞く</button>${nxt()}`;$('#rp').onclick=()=>say(d.k,c.rate);go();if(!A)say(d.k,c.rate)});
  if(A)await say(d.k,c.rate)};
 const end=()=>{stop();app.innerHTML=`<h1>結果<small>${stg?'ステージ'+stg:'復習'}・${mode==='q'?'クイズ':'練習'}</small></h1><p class="score">${ok} / ${L.length}</p>${ng.length?`<h2>もう一度練習したい文</h2>${ng.map(d=>`<div class="rv"><b>${d.k}</b>　${d.y}<br>${d.j}</div>`).join('')}`:'<p>全部できました！次のステージへ進みましょう。</p>'}<div class="row"><button class="card" id="ag">もう一度</button><button class="card" id="hm">ホームへ</button></div>`;$('#ag').onclick=()=>run(stg,rv);$('#hm').onclick=home};
 item()}
const syl=(ci,vi)=>String.fromCharCode(0xAC00+(ci*21+vi)*28);
function chart(){stop();const c=st.cfg;
 app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>ハングル文字表</span></div><h1>ハングル文字表<small>タップで発音を聞く</small></h1><h2>母音（まず10個）</h2><div class="g5">${VOW.map((v,j)=>`<button class="hb" data-v="${j}"><span class="ko">${v[0]}</span>${v[2]}</button>`).join('')}</div><h2>子音（19個）</h2><div class="g5">${CON.map((r,j)=>`<button class="hb" data-c="${j}"><span class="ko">${r[0]}</span>${r[2].split(' ')[0]}</button>`).join('')}</div><div class="rv" id="cm">文字をタップしてください。</div><p class="foot">子音＋母音で1文字になります（例：ㄱ＋ㅏ＝가）。子音をタップすると、母音との組み合わせが出ます。</p>`;
 $('#bk').onclick=e=>{e.preventDefault();stop();home()};
 document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=VOW[+b.dataset.v];say(syl(11,v[1]),c.rate);$('#cm').innerHTML=`<b>${v[0]}</b>＝${v[2]}　${v[3]}`});
 document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const r=CON[+b.dataset.c],k=r[2].split(' ');say(syl(r[1],0),c.rate);
  $('#cm').innerHTML=`<b>${r[0]}</b>　${r[3]}<div class="g6">${COMBO.map(v=>`<button class="hb" data-s="${syl(r[1],v[1])}"><span class="ko">${syl(r[1],v[1])}</span>${k[v[2]]}</button>`).join('')}</div>`;
  document.querySelectorAll('[data-s]').forEach(x=>x.onclick=()=>say(x.dataset.s,c.rate))})}
function hquiz(){stop();const c=st.cfg,my=tok,alive=()=>my===tok;let i=0,ok=0;
 const pool=CON.slice(0,14).flatMap(r=>COMBO.map(v=>[r,v])),Q=sh(pool).slice(0,8),S=x=>syl(x[0][1],x[1][1]);
 const item=async()=>{if(!alive())return;if(i>=Q.length)return end();const q=Q[i],cs=S(q);
  const opts=sh([q,...sh(pool.filter(x=>S(x)!==cs&&(x[0]===q[0]||x[1]===q[1]))).filter((x,j,a)=>a.findIndex(y=>S(y)===S(x))===j).slice(0,3)]);
  app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>聞き取りクイズ　${i+1} / ${Q.length}</span></div><div class="q">🔊 聞こえた文字はどれ？</div><button class="play" id="pl">▶ もう一度聞く</button><div class="ch" id="cc">${opts.map((x,j)=>`<button data-j="${j}" style="font-size:1.8rem;text-align:center">${S(x)}</button>`).join('')}</div><div id="fb"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();stop();home()};$('#pl').onclick=()=>say(cs,.7);
  document.querySelectorAll('#cc button').forEach(b=>b.onclick=()=>{const g=S(opts[+b.dataset.j])===cs;document.querySelectorAll('#cc button').forEach((x,k)=>{x.disabled=true;if(S(opts[k])===cs)x.classList.add('ok');else if(x===b)x.classList.add('ng')});g&&ok++;
   $('#fb').innerHTML=`<div class="exp ${g?'g':'b'}"><b>${g?'正解！':'不正解'}</b>　${cs}＝${q[0][2].split(' ')[q[1][2]]}</div><button class="next">${i+1<Q.length?'次へ':'結果を見る'}</button>`;$('.next').onclick=()=>{i++;item()}});
  await say(cs,.7)};
 const end=()=>{const z=st.s.hq=st.s.hq||{n:0,sum:0};z.n++;z.sum+=Math.round(100*ok/Q.length);save();app.innerHTML=`<h1>結果<small>ハングル聞き取り</small></h1><p class="score">${ok} / ${Q.length}</p><div class="row"><button class="card" id="ag">もう一度</button><button class="card" id="hm">ホームへ</button></div>`;$('#ag').onclick=hquiz;$('#hm').onclick=home};
 item()}
home();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');
