const $=s=>document.querySelector(s),KEY='korean-drill-v1',app=$('#app');
let st={};try{st=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){st={}}
st.cfg=Object.assign({rate:.8,kana:1,mode:'p',by:'s'},st.cfg);st.miss=st.miss||{};st.s=st.s||{};st.rv=st.rv||{};st.days=st.days||[];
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
 <div class="set">モード <select id="md"><option value="p" ${c.mode=='p'?'selected':''}>練習（聞く→まねる）</option><option value="q" ${c.mode=='q'?'selected':''}>クイズ（聞き取り）</option></select>　速度 <select id="rt">${[.6,.7,.8,.9,1].map(r=>`<option ${r==c.rate?'selected':''}>${r}</option>`).join('')}</select><br>ステージ分け <select id="by"><option value="s" ${c.by=='s'?'selected':''}>場面別</option><option value="l" ${c.by=='l'?'selected':''}>長さ別（短い文から）</option></select>　<label><input type="checkbox" id="ka" ${c.kana?'checked':''}> カタカナ読みを表示</label>　<a href="#" id="tp">韓国語のコツ</a>　<a href="#" id="tst">音声テスト</a></div>
 <div class="menu">${dcard()}<button class="card" id="hc"><b>はじめに：ハングル文字表</b><span>母音・子音を聞いて覚える（タップで発音）</span><em>読めなくても大丈夫</em></button><button class="card" id="hq"><b>ハングル聞き取りクイズ</b><span>音を聞いて、正しい文字を選ぶ</span><em>${acc('hq')}</em></button>${(c.by==='l'?LSTG:STG).map(g=>`<button class="card" data-g="${g[0]}"><b>ステージ${g[0]}：${g[1]}</b><span>${g[2]}</span><em>${acc(c.mode+(c.by==='l'?'L':'')+g[0])}　${DATA.filter(d=>(c.by==='l'?lstage(d):d.s)===g[0]).length}文</em></button>`).join('')}<button class="card" id="rw"><b>ハングルの読み書き（パッチム・連音）</b><span>終声の音・つなげ読み・文字の組み立て</span><em>4つの練習</em></button><button class="card" id="nc"><b>数字表（漢数詞・固有語）</b><span>値段と個数の数え方を聞いて覚える</span><em>まずここから</em></button><button class="card" id="nq"><b>数字・値段クイズ</b><span>聞いて、数字や値段を選ぶ</span><em>値段 ${acc('nw')}</em></button><button class="card" id="sk"><b>自分から話しかける練習</b><span>日本語の指示を見て、韓国語で言ってみる（ヒントなしほど高得点）</span><em>${SPEAK.length}問</em></button><button class="card" id="sc"><b>場面別の会話（ロールプレイ）</b><span>相手のセリフを聞いて、返事を選ぶ（12場面：レストラン・空港・病院・美容院・雑談など）</span><em>${SCENES.map((x,j)=>acc('sc'+j)).filter(x=>x!=='未挑戦').length}/${SCENES.length} 場面に挑戦</em></button><button class="card" id="rv" ${nm?'':'disabled'}><b>苦手の復習</b><span>70点未満・不正解の文だけ</span><em>${nm?nm+'文が復習待ち':'復習する文はありません'}</em></button></div>
 <p class="foot">※ カタカナ読みは目安です。音声をよく聞いてまねしましょう。発音判定は音声認識を使います（端末により通信が必要）。</p><p class="foot"><a href="#" id="rs">記録をリセット</a></p>`;
 const cf=()=>{c.mode=$('#md').value;c.by=$('#by').value;c.rate=+$('#rt').value;c.kana=+$('#ka').checked;save();home()};['md','by','rt','ka'].forEach(i=>$('#'+i).onchange=cf);
 $('#tst').onclick=e=>{e.preventDefault();say('안녕하세요.',c.rate)};
 $('#tp').onclick=e=>{e.preventDefault();app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>韓国語のコツ</span></div><h1>韓国語のコツ</h1>${TIPS.map(t=>`<div class="rv">${t}</div>`).join('')}`;$('#bk').onclick=e=>{e.preventDefault();home()}};
 $('#dy').onclick=()=>daily();$('#hc').onclick=()=>chart();$('#nc').onclick=ntable;$('#rw').onclick=rwmenu;$('#sc').onclick=smenu;$('#sk').onclick=skmenu;$('#nq').onclick=nmenu;$('#hq').onclick=hquiz;document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>run(+b.dataset.g));$('#rv').onclick=()=>run(0,1);
 $('#rs').onclick=e=>{e.preventDefault();if(confirm('記録を消しますか？')){st={cfg:c,miss:{},s:{},rv:{},days:[]};save();home()}}}
function run(stg,rv){const c=st.cfg,mode=c.mode;stop();
 let L=DATA.filter(d=>rv?st.miss[d.id]:(c.by==='l'?lstage(d):d.s)===stg);if(!L.length)return home();const full=L;L=(rv||mode==='q'||c.by==='l'||L.length>8?sh(L):L).slice(0,8);if(mode==='p'&&!rv)L.sort(c.by==='l'?(a,b)=>hgLen(a)-hgLen(b):(a,b)=>full.indexOf(a)-full.indexOf(b));
 const my=tok,alive=()=>my===tok;let i=0,ok=0;const ng=[];
 const rec=(d,sc)=>{const k=mode+(c.by==='l'?'L'+lstage(d):d.s),z=st.s[k]=st.s[k]||{n:0,sum:0};z.n++;z.sum+=sc;sc<70?st.miss[d.id]=1:delete st.miss[d.id];save()};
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
const DG='영일이삼사오육칠팔구',sino=n=>{const t=Math.floor(n/10),o=n%10;return(t?(t===1?'십':DG[t]+'십'):'')+(o?DG[o]:'')};
const wonK=n=>{const u=(v,w)=>v?(v===1?w:DG[v]+w):'';return u(Math.floor(n/1e4),'만')+u(Math.floor(n%1e4/1e3),'천')+u(Math.floor(n%1e3/100),'백')};
function ntable(){stop();const c=st.cfg,V=[1,2,3,4,5,6,7,8,9,10,100,1000,10000];
 app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>数字表</span></div><h1>数字表<small>タップで発音を聞く</small></h1><h2>漢数詞（値段・日付・電話番号・分）</h2><div class="g5">${SINO.slice(0,13).map((x,j)=>`<button class="hb" data-t="${x[0]}"><span class="ko">${x[0]}</span>${V[j].toLocaleString()}<br>${x[1]}</button>`).join('')}</div><h2>固有語（個数・人数・〜時）</h2><div class="g5">${NAT.map((x,j)=>`<button class="hb" data-t="${x[0]}"><span class="ko">${x[0]}</span>${j+1}<br>${x[1]}</button>`).join('')}</div><h2>使い分けのルール</h2>${NRULES.map(t=>`<div class="rv">${t}</div>`).join('')}`;
 $('#bk').onclick=e=>{e.preventDefault();stop();home()};document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>say(b.dataset.t,c.rate))}
function nmenu(){stop();app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>数字・値段クイズ</span></div><h1>数字・値段クイズ</h1><button class="card" data-k="n"><b>固有語 1〜10</b><span>하나・둘・셋… を聞いて数字を選ぶ</span><em>${acc('nn')}</em></button><button class="card" data-k="s"><b>漢数詞 1〜99</b><span>삼십오 などを聞いて数字を選ぶ</span><em>${acc('ns')}</em></button><button class="card" data-k="w"><b>値段（ウォン）</b><span>삼만 오천 원 などを聞いて金額を選ぶ</span><em>${acc('nw')}</em></button>`;
 $('#bk').onclick=e=>{e.preventDefault();home()};document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>nquiz(b.dataset.k))}
function nquiz(kind){stop();const c=st.cfg,my=tok,alive=()=>my===tok,N=8,rnd=n=>1+Math.floor(Math.random()*n);let i=0,ok=0;
 const gen=()=>{if(kind==='n')return rnd(10);if(kind==='s')return rnd(99);let n=0;while(!n)n=Math.floor(Math.random()*10)*1e4+Math.floor(Math.random()*10)*1e3+(Math.random()<.4?500:0);return n};
 const txt=n=>kind==='n'?NAT[n-1][0]:kind==='s'?sino(n):wonK(n)+' 원',lab=n=>kind==='w'?n.toLocaleString()+'원':String(n);
 const near=n=>{const S=new Set([n]),D=kind==='w'?[500,1000,10000,-500,-1000,-10000]:kind==='s'?[1,-1,10,-10,11,-11]:[1,-1,2,-2,3,-3];
  sh(D).forEach(d=>{const m=n+d;if(S.size<4&&m>0&&(kind==='w'?m<1e5:kind==='s'?m<100:m<=10))S.add(m)});
  while(S.size<4)S.add(kind==='n'?rnd(10):kind==='s'?rnd(99):n+rnd(9)*1000);return sh([...S])};
 const item=async()=>{if(!alive())return;if(i>=N)return end();const n=gen(),o=near(n);
  app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>${i+1} / ${N}</span></div><div class="q">🔊 聞こえた${kind==='w'?'金額':'数字'}はどれ？</div><button class="play" id="pl">▶ もう一度聞く</button><div class="ch" id="cc">${o.map((x,j)=>`<button data-j="${j}" style="font-size:1.4rem;text-align:center">${lab(x)}</button>`).join('')}</div><div id="fb"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();stop();nmenu()};$('#pl').onclick=()=>say(txt(n),c.rate);
  document.querySelectorAll('#cc button').forEach(b=>b.onclick=()=>{const g=o[+b.dataset.j]===n;document.querySelectorAll('#cc button').forEach((x,k)=>{x.disabled=true;if(o[k]===n)x.classList.add('ok');else if(x===b)x.classList.add('ng')});g&&ok++;
   $('#fb').innerHTML=`<div class="exp ${g?'g':'b'}"><b>${g?'正解！':'不正解'}</b>　${lab(n)} ＝ <b>${txt(n)}</b>${kind==='n'?'（'+NAT[n-1][1]+'）':''}</div><button class="next">${i+1<N?'次へ':'結果を見る'}</button>`;$('.next').onclick=()=>{i++;item()}});
  await say(txt(n),c.rate)};
 const end=()=>{const k='n'+kind,z=st.s[k]=st.s[k]||{n:0,sum:0};z.n++;z.sum+=Math.round(100*ok/N);save();app.innerHTML=`<h1>結果<small>数字・値段クイズ</small></h1><p class="score">${ok} / ${N}</p><div class="row"><button class="card" id="ag">もう一度</button><button class="card" id="hm">メニューへ</button></div>`;$('#ag').onclick=()=>nquiz(kind);$('#hm').onclick=nmenu};
 item()}
function smenu(){stop();app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>場面別の会話</span></div><h1>場面別の会話<small>相手のセリフを聞いて、正しい返事を選ぼう</small></h1>${SCENES.map((x,j)=>`<button class="card" data-i="${j}"><b>${x.n}（${x.t.length}やりとり）</b><span>${x.d}</span><em>${acc('sc'+j)}</em></button>`).join('')}<p class="foot">セリフが聞き取れないときは「セリフを表示」で確認できます。</p>`;
 $('#bk').onclick=e=>{e.preventDefault();home()};document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>scene(+b.dataset.i))}
function scene(si){stop();const c=st.cfg,S=SCENES[si],my=tok,alive=()=>my===tok;let i=0,ok=0;
 const item=async()=>{if(!alive())return;if(i>=S.t.length)return end();const t=S.t[i],right=t[3][0],opts=sh(t[3]);
  app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>${S.n}　${i+1} / ${S.t.length}</span></div><div class="q"><small style="text-align:left">${S.d}</small><div style="margin-top:6px">相手：<b>🔊 聞いてください</b></div><div id="qt" hidden><div class="ko" style="font-size:1.4rem">${t[0]}</div>${c.kana?`<div class="ka">${t[1]}</div>`:''}<div>${t[2]}</div></div></div><div class="row"><button class="play" id="pl">▶ もう一度聞く</button><button class="play" id="sw">セリフを表示</button></div><p class="foot">あなたの返事は？</p><div class="ch" id="cc">${opts.map((x,j)=>`<button data-j="${j}"><b>${x[0]}</b>${c.kana?'<br>'+x[1]:''}<br><small>${x[2]}</small></button>`).join('')}</div><div id="fb" aria-live="polite"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();stop();smenu()};$('#pl').onclick=()=>say(t[0],c.rate);$('#sw').onclick=()=>{$('#qt').hidden=!$('#qt').hidden};
  document.querySelectorAll('#cc button').forEach(b=>b.onclick=()=>{const g=opts[+b.dataset.j]===right;document.querySelectorAll('#cc button').forEach((x,k)=>{x.disabled=true;if(opts[k]===right)x.classList.add('ok');else if(x===b)x.classList.add('ng')});g&&ok++;$('#qt').hidden=false;
   $('#fb').innerHTML=`<div class="exp ${g?'g':'b'}"><b>${g?'正解！':'おしい！'}</b>　${t[4]}</div><div class="row"><button class="play" id="rp">▶ 返事を聞く</button><button class="play" id="sp">🎤 言ってみる</button></div><div id="sr"></div><button class="next">${i+1<S.t.length?'次へ':'結果を見る'}</button>`;
   $('#rp').onclick=()=>say(right[0],c.rate);$('.next').onclick=()=>{i++;item()};
   $('#sp').onclick=async()=>{$('#sr').innerHTML='<div class="exp g">🎤 正しい返事を声に出してください…（6秒）</div>';const r=await listen();if(!alive())return;
    $('#sr').innerHTML=r===null?'<div class="exp b">この端末は音声認識に未対応です。「返事を聞く」をまねして言ってみましょう。</div>':!r.length?'<div class="exp b">声を認識できませんでした。</div>':(()=>{const m=Math.max(...r.map(x=>sim(x,right[0])));return`<div class="exp ${m>=70?'g':'b'}">認識結果：${r[0]}<br>一致度 ${m}点　${m>=70?'いい発音です！':'もう一度、まねしてみましょう。'}</div>`})()};
   say(right[0],c.rate)});
  await say(t[0],c.rate)};
 const end=()=>{const k='sc'+si,z=st.s[k]=st.s[k]||{n:0,sum:0};z.n++;z.sum+=Math.round(100*ok/S.t.length);save();app.innerHTML=`<h1>結果<small>${S.n}</small></h1><p class="score">${ok} / ${S.t.length}</p><div class="row"><button class="card" id="ag">もう一度</button><button class="card" id="hm">場面の一覧へ</button></div>`;$('#ag').onclick=()=>scene(si);$('#hm').onclick=smenu};
 item()}
function skmenu(){stop();const G=[...new Set(SPEAK.map(x=>x.sc))];
 app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>自分から話しかける</span></div><h1>自分から話しかける<small>日本語の指示を見て、韓国語で言ってみよう</small></h1><button class="card" data-i="-1"><b>ミックス（10問）</b><span>全場面からランダムに出題</span><em>${acc('spx')}</em></button>${G.map((g,j)=>`<button class="card" data-i="${j}"><b>${g}（${SPEAK.filter(x=>x.sc===g).length}問）</b><em>${acc('sp'+j)}</em></button>`).join('')}<p class="foot">ヒントなし＝★3、カナのヒント＝★2、ハングル表示＝★1。言えたら相手が返事をします。</p>`;
 $('#bk').onclick=e=>{e.preventDefault();home()};document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>skrun(+b.dataset.i))}
function skrun(gi){stop();const c=st.cfg,G=[...new Set(SPEAK.map(x=>x.sc))],my=tok,alive=()=>my===tok,key='sp'+(gi<0?'x':gi);
 const L=sh(gi<0?SPEAK:SPEAK.filter(x=>x.sc===G[gi])).slice(0,gi<0?10:8);let i=0,pts=0;
 const item=()=>{if(!alive())return;if(i>=L.length)return end();const d=L[i];let h=0,ok=false;
  app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>${gi<0?'ミックス':G[gi]}　${i+1} / ${L.length}</span></div><div class="q"><small>${d.sc}</small><div style="font-size:1.15rem;margin:6px 0"><b>${d.g}</b></div><div id="hn"></div></div><div class="row"><button class="play" id="mic">🎤 話す</button><button class="play" id="hint">💡 ヒント</button></div><div id="fb" aria-live="polite"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();stop();skmenu()};
  const win=tr=>{if(ok)return;ok=true;pts+=3-h;$('#mic').disabled=$('#hint').disabled=true;
   $('#fb').innerHTML=`<div class="exp g"><b>${'★'.repeat(3-h)}${'☆'.repeat(h)}</b>　言えました！${tr?'<br>認識結果：'+tr:''}</div><div class="exp">相手：<b>${d.rk}</b>　${d.ry}<br>${d.rj}</div><div class="exp g">${d.e}</div><button class="next">${i+1<L.length?'次へ':'結果を見る'}</button>`;$('.next').onclick=()=>{i++;item()};say(d.rk,c.rate)};
  $('#hint').onclick=()=>{if(ok)return;h=Math.min(2,h+1);$('#hn').innerHTML=h===1?`<div class="ka">${d.y}</div>`:`<div class="ko" style="font-size:1.5rem">${d.k}</div><div class="ka">${d.y}</div><div>${d.j}</div>`;if(h===2)say(d.k,c.rate)};
  $('#mic').onclick=async()=>{const fb=$('#fb');fb.innerHTML='<div class="exp g">🎤 韓国語で言ってください…（6秒）</div>';const r=await listen();if(!alive()||ok)return;
   if(r===null){fb.innerHTML=`<div class="exp b">この端末は音声認識に未対応です。自分で判定してください。</div><div class="row"><button class="play" id="yes">言えた</button><button id="no">もう一度</button></div>`;$('#yes').onclick=()=>win('');$('#no').onclick=()=>{fb.innerHTML=''};return}
   if(!r.length){fb.innerHTML='<div class="exp b">声を認識できませんでした。もう一度、はっきり話してみましょう。</div>';return}
   const m=Math.max(...r.map(t=>sim(t,d.k)));if(m>=70)win(r[0]);else fb.innerHTML=`<div class="exp b">認識結果：${r[0]}<br>一致度 ${m}点　もう一度、またはヒントを使ってみましょう。</div>`}};
 const end=()=>{const z=st.s[key]=st.s[key]||{n:0,sum:0};z.n++;z.sum+=Math.round(100*pts/(3*L.length));save();app.innerHTML=`<h1>結果<small>自分から話しかける</small></h1><p class="score">★ ${pts} / ${3*L.length}</p><p>ヒントなしで言えるほど星が増えます。</p><div class="row"><button class="card" id="ag">もう一度</button><button class="card" id="hm">一覧へ</button></div>`;$('#ag').onclick=()=>skrun(gi);$('#hm').onclick=skmenu};
 item()}
const syf=(c,v,f)=>String.fromCharCode(0xAC00+(c*21+v)*28+(f||0)),ini=j=>CON.find(r=>r[0]===j),rn=n=>Math.floor(Math.random()*n);
function rwmenu(){stop();app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>読み書き</span></div><h1>ハングルの読み書き<small>パッチムと連音をマスター</small></h1><button class="card" id="r1"><b>パッチム表とルール</b><span>終声の7つの音と、つなげ読みの規則</span></button><button class="card" id="r2"><b>パッチム聞き取りクイズ</b><span>音を聞いて、終声を選ぶ（${acc('rp')}）</span></button><button class="card" id="r3"><b>連音の読みクイズ</b><span>つなげ読みの正しい発音を選ぶ（${acc('rl')}）</span></button><button class="card" id="r4"><b>ハングル組み立て（書き取り）</b><span>聞いた音を、子音・母音・終声から組み立てる（${acc('rb')}）</span></button>`;
 $('#bk').onclick=e=>{e.preventDefault();home()};$('#r1').onclick=ptable;$('#r2').onclick=()=>rquiz('p');$('#r3').onclick=()=>rquiz('l');$('#r4').onclick=()=>rquiz('b')}
function ptable(){stop();const c=st.cfg;app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>パッチム表</span></div><h1>パッチム表<small>タップで発音</small></h1>${PAT.map(r=>`<div class="rv"><b style="font-size:1.4rem">${r[0]}</b>　同じ音の文字：${r[1]}<br>${r[2]}<br><button class="hb" data-s="${r[3]}" style="width:auto;padding:6px 12px"><span class="ko" style="display:inline;font-size:1.3rem">${r[3]}</span>　${r[4]}（${r[5]}）▶</button></div>`).join('')}<h2>ルール</h2>${RULES2.map(t=>`<div class="rv">${t}</div>`).join('')}`;
 $('#bk').onclick=e=>{e.preventDefault();rwmenu()};document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>say(b.dataset.s,c.rate))}
function rquiz(kind){stop();const c=st.cfg,my=tok,alive=()=>my===tok,N=8,key='r'+kind;let i=0,ok=0;
 const FJ=['ㄱ','ㄴ','ㄹ','ㅁ','ㅂ','ㅇ'],IN=['ㄱ','ㄴ','ㄷ','ㄹ','ㅁ','ㅂ','ㅅ','ㅇ','ㅈ','ㅎ'],VO=[['ㅏ',0,0],['ㅗ',8,4],['ㅜ',13,2],['ㅣ',20,1]],FN=['','ㄱ','ㄴ','ㄹ','ㅁ','ㅂ'];
 const LQ=sh(LIAISON).slice(0,N),head=()=>`<div class="bar"><a href="#" id="bk">← 戻る</a><span>${i+1} / ${N}</span></div>`,nx=()=>`<button class="next">${i+1<N?'次へ':'結果を見る'}</button>`;
 const next=()=>{$('.next').onclick=()=>{i++;item()}};
 const pick=(opts,right,lab,fb)=>{document.querySelectorAll('#cc button').forEach(b=>b.onclick=()=>{const g=opts[+b.dataset.j]===right;document.querySelectorAll('#cc button').forEach((x,k)=>{x.disabled=true;if(opts[k]===right)x.classList.add('ok');else if(x===b)x.classList.add('ng')});g&&ok++;$('#fb').innerHTML=`<div class="exp ${g?'g':'b'}"><b>${g?'正解！':'おしい！'}</b>　${fb}</div>${nx()}`;next()})};
 const item=async()=>{if(!alive())return;if(i>=N)return end();
  if(kind==='p'){const f=FJ[rn(6)],r=CON[rn(14)],v=COMBO[rn(6)],ans=syf(r[1],v[1],FI[f]),pool=FJ.filter(x=>x!==f&&!(f==='ㄴ'&&x==='ㅇ')&&!(f==='ㅇ'&&x==='ㄴ')),o=sh([f,...sh(pool).slice(0,3)]).map(x=>syf(r[1],v[1],FI[x])),kana=r[2].split(' ')[v[2]]+FK[f];
   app.innerHTML=head()+`<div class="q">🔊 聞こえた文字はどれ？（終声に注意）</div><button class="play" id="pl">▶ もう一度聞く</button><div class="ch" id="cc">${o.map((x,j)=>`<button data-j="${j}" style="font-size:1.8rem;text-align:center">${x}</button>`).join('')}</div><div id="fb"></div>`;
   $('#pl').onclick=()=>say(ans,.7);pick(o,ans,0,`${ans}＝${kana}（終声 ${f}＝${FK[f]}）`);$('#bk').onclick=e=>{e.preventDefault();stop();rwmenu()};await say(ans,.7)}
  else if(kind==='l'){const q=LQ[i],o=sh([q[1],...q[2]]);
   app.innerHTML=head()+`<div class="q"><div class="ko">${q[0]}</div><div>${q[3]}</div><small style="text-align:left">実際の読み方は？</small></div><button class="play" id="pl">▶ 聞く</button><div class="ch" id="cc">${o.map((x,j)=>`<button data-j="${j}" style="text-align:center">${x}</button>`).join('')}</div><div id="fb"></div>`;
   $('#pl').onclick=()=>say(q[0],c.rate);pick(o,q[1],0,`<b>${q[0]}</b>＝${q[1]}<br>${q[4]}`);$('#bk').onclick=e=>{e.preventDefault();stop();rwmenu()}}
  else{const ti=IN[rn(10)],tv=VO[rn(4)],tf=FN[rn(6)],ans=syf(ini(ti)[1],tv[1],tf?FI[tf]:0),kana=ini(ti)[2].split(' ')[tv[2]]+(tf?FK[tf]:'');let sel={i:'',v:'',f:''};
   const bt=(arr,k)=>arr.map(x=>`<button class="hb" data-k="${k}" data-x="${x[0]||'なし'}"><span class="ko">${x[0]||'なし'}</span></button>`).join('');
   app.innerHTML=head()+`<div class="q">🔊 聞いて、ハングルを組み立てよう<div class="ka" style="font-size:1.4rem">${kana}</div></div><button class="play" id="pl">▶ 聞く</button><h2>① 最初の子音</h2><div class="g5">${bt(IN.map(x=>[x]),'i')}</div><h2>② 母音</h2><div class="g5">${bt(VO,'v')}</div><h2>③ 終声（パッチム）</h2><div class="g5">${bt(FN.map(x=>[x]),'f')}</div><div class="ko" id="pv" style="text-align:center">？</div><button class="play" id="chk">答え合わせ</button><div id="fb"></div><p class="foot">聞き分けにくい文字（ㅋㅌㅍㅊ、ㅓㅡ、終声のㄷㅇ）は除いています。</p>`;
   $('#bk').onclick=e=>{e.preventDefault();stop();rwmenu()};$('#pl').onclick=()=>say(ans,.7);
   document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,x=b.dataset.x==='なし'?'':b.dataset.x;sel[k]=x;document.querySelectorAll(`[data-k="${k}"]`).forEach(y=>y.classList.remove('sel'));b.classList.add('sel');
    const v=VO.find(y=>y[0]===sel.v),ii=sel.i&&ini(sel.i);$('#pv').textContent=ii&&v?syf(ii[1],v[1],sel.f?FI[sel.f]:0):'？'});
   $('#chk').onclick=()=>{if(!sel.i||!sel.v){$('#fb').innerHTML='<div class="exp b">子音と母音を選んでください。</div>';return}
    const g=sel.i===ti&&sel.v===tv[0]&&sel.f===tf;g&&ok++;$('#chk').disabled=true;$('#fb').innerHTML=`<div class="exp ${g?'g':'b'}"><b>${g?'正解！':'おしい！'}</b>　答え：<b>${ans}</b>（${ti}＋${tv[0]}${tf?'＋'+tf:''}）＝${kana}</div>${nx()}`;next()};
   await say(ans,.7)}};
 const end=()=>{const z=st.s[key]=st.s[key]||{n:0,sum:0};z.n++;z.sum+=Math.round(100*ok/N);save();app.innerHTML=`<h1>結果<small>読み書き</small></h1><p class="score">${ok} / ${N}</p><div class="row"><button class="card" id="ag">もう一度</button><button class="card" id="hm">メニューへ</button></div>`;$('#ag').onclick=()=>rquiz(kind);$('#hm').onclick=rwmenu};
 item()}
// 今日の5問：苦手・復習期限の文を優先し、足りなければ新しい文（短い順）で補う。正解で復習間隔が 1→3→7→14→30日 と延びる
const fmtD=t=>t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'),tdy=()=>fmtD(new Date()),addD=(x,n)=>{const t=new Date(x+'T00:00:00');t.setDate(t.getDate()+n);return fmtD(t)},IV=[1,3,7,14,30];
const isDue=(d,T)=>st.miss[d.id]||(st.rv[d.id]&&st.rv[d.id].d<=T);
const streak=()=>{let n=0,t=tdy();if(!st.days.includes(t))t=addD(t,-1);while(st.days.includes(t)){n++;t=addD(t,-1)}return n};
function dcard(){const T=tdy(),S=st.today,done=S&&S.d===T&&S.i>=S.ids.length,nd=DATA.filter(d=>isDue(d,T)).length;
 return `<button class="card" id="dy" style="border:2px solid var(--ac)"><b>📅 今日の5問${done?'　✓ 完了':''}</b><span>苦手な文から、毎日5問だけ復習</span><em>連続 ${streak()}日　復習待ち ${nd}文</em></button>`}
function pick5(T){const due=DATA.filter(d=>isDue(d,T)).sort((a,b)=>((st.rv[a.id]||{b:0}).b-(st.rv[b.id]||{b:0}).b)||Math.random()-.5);let L=due.slice(0,5);
 if(L.length<5){const rest=DATA.filter(d=>!L.includes(d)).sort((a,b)=>(!!st.rv[a.id]-!!st.rv[b.id])||hgLen(a)-hgLen(b)||Math.random()-.5);L=L.concat(rest.slice(0,5-L.length))}return L.map(d=>d.id)}
function daily(fresh){stop();const T=tdy(),c=st.cfg,my=tok,alive=()=>my===tok;
 if(fresh||!st.today||st.today.d!==T){st.today={d:T,ids:pick5(T),i:0,ok:0};save()}
 const S=st.today,L=S.ids.map(id=>DATA.find(d=>d.id===id));
 const item=async()=>{if(!alive())return;if(S.i>=L.length)return end();const d=L[S.i],A=S.i%2===0,opts=sh([d,...sh(DATA.filter(x=>x.id!==d.id&&x.j!==d.j)).slice(0,3)]),r0=st.rv[d.id];
  app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>今日の5問　${S.i+1} / ${L.length}</span></div><div class="q"><small>${r0?'復習 '+(st.miss[d.id]?'（苦手）':''):'新しい文'}</small><div>${A?'🔊 聞いて、意味を選んでください':`<b>${d.j}</b><br><small>韓国語はどれ？</small>`}</div></div>${A?'<button class="play" id="pl">▶ もう一度聞く</button>':''}<div class="ch" id="cc">${opts.map((x,j)=>`<button data-j="${j}">${'ABCD'[j]}. ${A?x.j:x.k+'<br><small>'+x.y+'</small>'}</button>`).join('')}</div><div id="fb" aria-live="polite"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();stop();home()};if(A)$('#pl').onclick=()=>say(d.k,c.rate);
  document.querySelectorAll('#cc button').forEach(b=>b.onclick=()=>{const g=opts[+b.dataset.j]===d;document.querySelectorAll('#cc button').forEach((x,k)=>{x.disabled=true;if(opts[k]===d)x.classList.add('ok');else if(x===b)x.classList.add('ng')});
   const r=st.rv[d.id]||{b:0};if(g){r.b=Math.min(5,r.b+1);r.d=addD(T,IV[r.b-1]);delete st.miss[d.id];S.ok++}else{r.b=0;r.d=addD(T,1);st.miss[d.id]=1}st.rv[d.id]=r;S.i++;save();
   $('#fb').innerHTML=`<div class="exp ${g?'g':'b'}"><b>${g?'正解！':'おしい！'}</b>　${g?'次の復習は '+IV[r.b-1]+'日後':'明日もう一度出ます'}<br><b>${d.k}</b>　${d.y}<br>${d.j}　${d.e}</div><div class="row"><button class="play" id="rp">▶ 聞く</button><button class="play" id="sp">🎤 言ってみる</button></div><div id="sr"></div><button class="next">${S.i<L.length?'次へ':'結果を見る'}</button>`;
   $('#rp').onclick=()=>say(d.k,c.rate);$('.next').onclick=item;
   $('#sp').onclick=async()=>{$('#sr').innerHTML='<div class="exp g">🎤 声に出してください…（6秒）</div>';const t=await listen();if(!alive())return;$('#sr').innerHTML=t===null?'<div class="exp b">この端末は音声認識に未対応です。お手本をまねして言ってみましょう。</div>':!t.length?'<div class="exp b">声を認識できませんでした。</div>':(()=>{const m=Math.max(...t.map(x=>sim(x,d.k)));return`<div class="exp ${m>=70?'g':'b'}">認識結果：${t[0]}　一致度 ${m}点</div>`})()};
   say(d.k,c.rate)});
  if(A)await say(d.k,c.rate)};
 const end=()=>{if(!st.days.includes(T)){st.days.push(T);st.days=st.days.slice(-365)}save();
  app.innerHTML=`<h1>今日の5問<small>おつかれさまでした</small></h1><p class="score">${S.ok} / ${L.length}</p><p>連続 <b>${streak()}</b> 日</p>${L.map(d=>{const r=st.rv[d.id]||{b:0};return`<div class="rv"><b>${d.k}</b>　${d.y}<br>${d.j}　<small>${r.b?'次の復習：'+IV[r.b-1]+'日後':'明日もう一度'}</small></div>`}).join('')}<div class="row"><button class="card" id="more">もう5問</button><button class="card" id="hm">ホームへ</button></div><p class="foot">毎日少しずつ続けるのがコツです。正解を重ねるほど、復習の間隔がのびます（1→3→7→14→30日）。</p>`;
  $('#more').onclick=()=>daily(true);$('#hm').onclick=home};
 item()}
home();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');
