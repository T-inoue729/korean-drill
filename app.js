const $=s=>document.querySelector(s),KEY='korean-drill-v1',app=$('#app');
const DEF={rate:.8,kana:1,mode:'p',by:'s'};
let st=Common.load(KEY,DEF);
const save=()=>Common.save(KEY,st);
const sh=Common.sh;
const wait=Common.wait;
const tts='speechSynthesis'in window,SR=window.SpeechRecognition||window.webkitSpeechRecognition;let tok=0,curRec=null;const hooks=[];
const voice=()=>{const v=tts?speechSynthesis.getVoices().filter(x=>/^ko/i.test(x.lang)):[];return v.find(x=>x.localService)||v[0]};
const say=(t,rate)=>new Promise(res=>{if(!tts)return res();speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';const v=voice();if(v)u.voice=v;u.rate=rate;u.onend=u.onerror=()=>res();speechSynthesis.speak(u);setTimeout(()=>res(),3000+t.length*350)});
if(tts){speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=()=>{const w=document.getElementById('vw');if(w&&voice())w.remove()}}
const stop=()=>{tok++;hooks.splice(0).forEach(f=>f());tts&&speechSynthesis.cancel();if(curRec){try{curRec.r.stop()}catch(e){}curRec=null}};
const acc=k=>Common.acc(st,k);
const hg=s=>s.replace(/[^\uAC00-\uD7A3]/g,'');
function lc(a,b){const d=[];for(let i=0;i<=a.length;i++)d[i]=Array(b.length+1).fill(0);
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=a[i-1]===b[j-1]?d[i-1][j-1]+1:Math.max(d[i-1][j],d[i][j-1]);return d[a.length][b.length]}
const sim1=(a,b)=>{a=hg(a);b=hg(b);return a&&b?Math.round(100*lc(a,b)/Math.max(a.length,b.length)):0};
// 認識結果の数字は、漢数詞と固有語の両方の読みで比べて高い方を採る
const sinoN=n=>{let s='';for(const [v,w] of [[10000,'만'],[1000,'천'],[100,'백'],[10,'십']]){const q=Math.floor(n/v);if(q){s+=(q>1?sinoN(q):'')+w;n%=v}}return s+['','일','이','삼','사','오','육','칠','팔','구'][n]};
const natN=n=>n===20?'스무':n>0&&n<100?['','열','스물','서른','마흔','쉰','예순','일흔','여든','아흔'][Math.floor(n/10)]+['','한','두','세','네','다섯','여섯','일곱','여덟','아홉'][n%10]:sinoN(n);
const sim=(a,b)=>{const t=a.replace(/(\d),(?=\d{3})/g,'$1');return Math.max(sim1(t.replace(/\d+/g,n=>sinoN(+n)),b),sim1(t.replace(/\d+/g,n=>natN(+n)),b))};
// 音声認識（韓国語）。使えなければ null、聞き取れなければ []
const SRERR={'not-allowed':'マイクまたは音声認識が許可されていません。端末やブラウザの設定で許可してください。','service-not-allowed':'この端末では音声認識が許可されていません。端末やブラウザの設定を確認してください。','audio-capture':'マイクが使えません。接続と設定を確認してください。',network:'通信エラーで音声認識を使えませんでした。接続を確認してください。','language-not-supported':'この端末の音声認識は韓国語に対応していません。'};
function listen(lang){return new Promise(res=>{if(!SR)return res(null);let t=[],r;try{r=new SR()}catch(e){return res(null)}
 r.lang=typeof lang==='string'?lang:'ko-KR';r.maxAlternatives=3;r.onresult=e=>{t=[...e.results[0]].map(a=>a.transcript)};r.onend=()=>res(t);r.onerror=e=>{const x=e&&e.error;if(x&&x!=='no-speech'&&x!=='aborted')t.err=SRERR[x]||'音声認識を利用できませんでした（発音の問題ではありません）。';res(t)};
 try{r.start()}catch(e){return res(null)}setTimeout(()=>{try{r.stop()}catch(e){}setTimeout(()=>res(t),1500)},6000)})}
let lastSec=null;const back=()=>lastSec?section(lastSec):home();
const SECN={m:'🔤 文字',p:'📖 フレーズ',c:'💬 会話',r:'🔁 復習'};
function home(){stop();lastSec=null;const nm=Object.keys(st.miss).length;
 app.innerHTML=`<h1>韓国語ゼロから<small>聞いて、まねて、日常会話をひとこと言えるように</small></h1>${tts&&voice()?'':'<p class="exp b" id="vw">韓国語の音声が見つかりません。端末の設定（テキスト読み上げ）で韓国語の音声を追加してください。</p>'}${dcard()}<div class="rv"><b>はじめての方へ</b><div class="row"><button class="play" data-st="1">① 文字表</button><button class="play" data-st="2">② ステージ1</button><button class="play" data-st="3">③ 今日の5問</button></div></div>
 <div class="menu"><button class="card" id="wd"><b>📚 ことば一覧（発音練習）</b><span>好きな言葉を選んで、聞く・声に出す・録音して聞き比べ</span><em>${DATA.length}語</em></button><button class="card" data-sec="m"><b>🔤 文字</b><span>ハングル文字表・聞き取り・パッチム・連音</span></button><button class="card" data-sec="p"><b>📖 フレーズ</b><span>あいさつ〜長い文、数字と値段</span><em>${DATA.length}文</em></button><button class="card" data-sec="c"><b>💬 会話</b><span>場面別ロールプレイ・自分から話しかける</span><em>${SCENES.length}場面・${SPEAK.length}問</em></button><button class="card" data-sec="r"><b>🔁 復習</b><span>苦手な文の復習・記録</span><em>${nm?nm+'文が復習待ち':'苦手な文はありません'}</em></button><button class="card" id="em"><b>🆘 緊急フレーズ</b><span>通信なしで表示</span></button></div>
 <p class="foot"><a href="#" id="cf">⚙ 設定（速度・カタカナ）</a>　<a href="#" id="tp">韓国語のコツ</a></p>`;
 $('#dy').onclick=()=>daily();$('#wd').onclick=()=>WORDS.list();$('#em').onclick=()=>EMG.open();document.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{const k=b.dataset.st;if(k==='1'){lastSec='m';chart()}else if(k==='2'){lastSec='p';run(1)}else daily()});document.querySelectorAll('[data-sec]').forEach(b=>b.onclick=()=>section(b.dataset.sec));
 $('#cf').onclick=e=>{e.preventDefault();settings()};
 $('#tp').onclick=e=>{e.preventDefault();app.innerHTML=`<div class="bar"><a href="#" id="bk">← ホーム</a><span>韓国語のコツ</span></div><h1>韓国語のコツ</h1>${TIPS.map(t=>`<div class="rv">${t}</div>`).join('')}`;$('#bk').onclick=e=>{e.preventDefault();home()}}}
function settings(){const c=st.cfg;app.innerHTML=`<div class="bar"><a href="#" id="bk">← ホーム</a><span>設定</span></div><h1>⚙ 設定</h1><div class="set">音声の速度 <select id="rt">${[.6,.7,.8,.9,1].map(r=>`<option ${r==c.rate?'selected':''}>${r}</option>`).join('')}</select></div><div class="set"><label><input type="checkbox" id="ka" ${c.kana?'checked':''}> カタカナ読みを表示</label></div><button class="card" id="tst"><b>音声テスト</b><span>안녕하세요 を再生します</span></button>${Common.backupUI()}<p class="foot">カタカナ読みは目安です。音声をよく聞いてまねしましょう。発音判定は音声認識を使います（端末により通信が必要）。</p>`;
 $('#bk').onclick=e=>{e.preventDefault();home()};$('#rt').onchange=()=>{c.rate=+$('#rt').value;save()};$('#ka').onchange=()=>{c.kana=+$('#ka').checked;save()};$('#tst').onclick=()=>say('안녕하세요.',c.rate);
 Common.bindBackup('korean',DEF,()=>st,v=>{st=v;save()},home)}
function section(k){stop();lastSec=k;const c=st.cfg,nm=Object.keys(st.miss).length;let h='';
 if(k==='m')h=`<button class="card" id="hc"><b>ハングル文字表</b><span>母音・子音を聞いて覚える（タップで発音）</span><em>まずここから</em></button><button class="card" id="hq"><b>ハングル聞き取りクイズ</b><span>音を聞いて、正しい文字を選ぶ</span><em>${acc('hq')}</em></button><button class="card" id="rw"><b>読み書き（パッチム・連音）</b><span>終声の音・つなげ読み・文字の組み立て</span><em>4つの練習</em></button>`;
 else if(k==='p')h=`<div class="set">モード <select id="md"><option value="p" ${c.mode=='p'?'selected':''}>練習（聞く→まねる）</option><option value="q" ${c.mode=='q'?'selected':''}>クイズ（聞き取り）</option></select>　ステージ分け <select id="by"><option value="s" ${c.by=='s'?'selected':''}>場面別</option><option value="l" ${c.by=='l'?'selected':''}>長さ別（短い文から）</option></select></div><div class="menu">${(c.by==='l'?LSTG:STG).map(g=>`<button class="card" data-g="${g[0]}"><b>ステージ${g[0]}：${g[1]}</b><span>${g[2]}</span><em>${acc(c.mode+(c.by==='l'?'L':'')+g[0])}　${DATA.filter(d=>(c.by==='l'?lstage(d):d.s)===g[0]).length}文（1回8問まで）</em></button>`).join('')}<button class="card" id="nc"><b>数字表（漢数詞・固有語）</b><span>値段と個数の数え方を聞いて覚える</span><em>まずここから</em></button><button class="card" id="nq"><b>数字・値段クイズ</b><span>聞いて、数字や値段を選ぶ</span><em>値段 ${acc('nw')}</em></button></div>`;
 else if(k==='c')h=`<button class="card" id="sc"><b>場面別の会話（ロールプレイ）</b><span>相手のセリフを聞いて、返事を選ぶ</span><em>${SCENES.length}場面</em></button><button class="card" id="sk"><b>自分から話しかける練習</b><span>日本語の指示を見て、韓国語で言ってみる（ヒントなしほど高得点）</span><em>${SPEAK.length}問</em></button>`;
 else h=`<button class="card" id="rv" ${nm?'':'disabled'}><b>苦手の復習（70点未満・不正解）</b><span>全ステージの苦手な文から出題（70点以上で消えます）</span><em>${nm?nm+'文が復習待ち':'復習する文はありません'}</em></button><p class="foot">自己判定（「言えた」）の回数：${(st.s.self||{n:0}).n}回（平均点には含みません）</p><p class="foot">毎日の復習は、ホームの「📅今日の5問」が間隔をあけて自動で出題します。</p><p class="foot"><a href="#" id="rs">記録をリセット</a></p>`;
 app.innerHTML=`<div class="bar"><a href="#" id="bk">← ホーム</a><span>${SECN[k]}</span></div><h1>${SECN[k]}</h1>${h}`;$('#bk').onclick=e=>{e.preventDefault();home()};
 const on=(i,f)=>{const e=$('#'+i);if(e)e.onclick=f};on('hc',()=>chart());on('hq',hquiz);on('rw',rwmenu);on('nc',ntable);on('nq',nmenu);on('sc',smenu);on('sk',skmenu);on('rv',()=>run(0,1));
 on('rs',e=>{e.preventDefault();if(confirm('記録を消しますか？')){st=Common.fresh(c,DEF);save();home()}});
 document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>run(+b.dataset.g));
 if(k==='p'){const cf=()=>{c.mode=$('#md').value;c.by=$('#by').value;save();section('p')};$('#md').onchange=cf;$('#by').onchange=cf}}
function run(stg,rv){const c=st.cfg,mode=c.mode;stop();
 let L=DATA.filter(d=>rv?st.miss[d.id]:(c.by==='l'?lstage(d):d.s)===stg);if(!L.length){alert('出題できる文がありません。');return back()}const seen=st.seen=st.seen||{},byLen=mode==='p'&&!rv&&c.by==='l';L=sh(L).sort((a,b)=>(seen[a.id]||0)-(seen[b.id]||0)||(byLen?hgLen(a)-hgLen(b):0)).slice(0,8);if(byLen)L.sort((a,b)=>hgLen(a)-hgLen(b));
 const my=tok,alive=()=>my===tok;let i=0,ok=0;const ng=[];
 const rec=(d,sc)=>{const k=mode+(c.by==='l'?'L'+lstage(d):d.s),z=st.s[k]=st.s[k]||{n:0,sum:0};z.n++;z.sum+=sc;sc<70?st.miss[d.id]=1:delete st.miss[d.id];save()};
 const head=()=>`<div class="bar"><a href="#" id="bk">← 戻る</a><span>${stg?'ステージ'+stg:'復習'}　${i+1} / ${L.length}</span></div>`;
 const nxt=()=>`<button class="next">${i+1<L.length?'次へ':'結果を見る'}</button>`;
 const go=()=>{$('.next').onclick=()=>{i++;item()}};
 const item=()=>{if(!alive())return;if(i>=L.length)return end();const d=L[i];seen[d.id]=(seen[d.id]||0)+1;save();mode==='q'?qz(d):pr(d)};
 const pr=async d=>{
  app.innerHTML=head()+`<div class="q"><div class="ko">${d.k}</div>${c.kana?`<div class="ka">${d.y}</div>`:''}<div>${d.j}</div><small style="text-align:left">${d.e}</small></div><button class="play" id="p1">▶ 聞く</button><button class="play" id="p2">▶ ゆっくり</button><button class="play" id="p3">🎤 声に出す</button><button class="play" id="p4">🎙 お手本のあとに録音して聞き比べ</button><div id="rc"></div><div id="fb" aria-live="polite"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();stop();back()};$('#p1').onclick=()=>say(d.k,c.rate);$('#p2').onclick=()=>say(d.k,.6);
  let clip='';const ids=['p1','p2','p3'];
  $('#p4').onclick=async()=>{const b=$('#p4');if(curRec){curRec.r.stop();return}
   ids.forEach(i=>$('#'+i).disabled=true);b.disabled=true;$('#rc').innerHTML='<div class="exp g">🔊 お手本のあと、録音が始まります（あなたの番）</div>';
   await say(d.k,c.rate);if(!alive())return;
   b.disabled=false;b.textContent='■ 止める（6秒で自動停止）';$('#rc').innerHTML='<div class="exp g">🎙 あなたの番です。声に出してください！</div>';
   const rr=await recClip(6000);if(!alive())return;
   ids.forEach(i=>$('#'+i).disabled=false);b.textContent='🎙 録音し直す';
   if(rr.err){$('#rc').innerHTML=`<div class="exp b">${rr.err}</div>`;return}
   if(clip)URL.revokeObjectURL(clip);clip=rr.url;const ply=()=>new Audio(clip).play().catch(()=>{});
   $('#rc').innerHTML='<div class="exp g">録音できました。お手本と聞き比べましょう。</div><div class="row"><button class="play" id="c1">▶ お手本</button><button class="play" id="c2">▶ 自分の声</button></div><button class="play" id="c3">▶▶ 続けて聞き比べ（お手本→自分）</button>';
   $('#c1').onclick=()=>say(d.k,c.rate);$('#c2').onclick=()=>{tts&&speechSynthesis.cancel();ply()};$('#c3').onclick=async()=>{await say(d.k,c.rate);if(alive()){await wait(400);ply()}}};
  let first=true;const fin=(sc,msg,self)=>{if(first){first=false;if(self){st.s.self=st.s.self||{n:0,sum:0};st.s.self.n++;save();ok++}else{rec(d,sc);sc>=70?ok++:ng.push(d)}}$('#fb').innerHTML=`<div class="exp ${sc>=70?'g':'b'}">${msg}</div>${nxt()}`;go()};
  $('#p3').onclick=async()=>{const fb=$('#fb');fb.innerHTML='<div class="exp g">🎤 お手本のあとに、声に出してください…（6秒）</div>';$('#p4').disabled=true;const r=await listen();if(!alive())return;$('#p4').disabled=false;
   if(r===null){fb.innerHTML=`<div class="exp b">この端末は音声認識に未対応です。自分で判定してください。</div><div class="row"><button class="play" id="ok">言えた</button><button id="ag">もう一度</button></div>`;$('#ok').onclick=()=>fin(100,'よくできました！（自己判定・平均点には入りません）',true);$('#ag').onclick=()=>{fb.innerHTML=''};return}
   if(!r.length){fb.innerHTML=`<div class="exp b">${r.err||'声を認識できませんでした。もう一度、はっきり話してみましょう。'}</div>`;return}
   const b=Math.max(...r.map(t=>sim(t,d.k)));fin(b,`認識結果：${r[0]}<br>認識の一致度 ${b}点　${b>=70?'通じました！':'もう一度、「ゆっくり」を聞いてまねしてみましょう。'}`)};
  await say(d.k,c.rate)};
 const qz=async d=>{const A=i%2===0,opts=sh([d,...sh(DATA.filter(x=>x.id!==d.id&&x.j!==d.j)).slice(0,3)]);
  app.innerHTML=head()+`<div class="q">${A?'<span id="stt">🔊 聞いて、意味を選んでください</span>':`<div>${d.j}</div><small style="text-align:left">韓国語はどれ？</small>`}</div>${A?'<button class="play" id="pl">▶ もう一度聞く</button>':''}<div class="ch" id="cc">${opts.map((x,j)=>`<button data-j="${j}">${'ABCD'[j]}. ${A?x.j:x.k+'<br><small>'+x.y+'</small>'}</button>`).join('')}</div><div id="fb" aria-live="polite"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();stop();back()};if(A)$('#pl').onclick=()=>say(d.k,c.rate);
  document.querySelectorAll('#cc button').forEach(b=>b.onclick=()=>{const g=opts[+b.dataset.j]===d;document.querySelectorAll('#cc button').forEach((x,k)=>{x.disabled=true;if(opts[k]===d)x.classList.add('ok');else if(x===b)x.classList.add('ng')});
   rec(d,g?100:0);g?ok++:ng.push(d);$('#fb').innerHTML=`<div class="exp ${g?'g':'b'}"><b>${g?'正解！':'不正解'}</b><br><b>${d.k}</b>　${d.y}<br>${d.j}　${d.e}</div><button class="play" id="rp">▶ 聞く</button>${nxt()}`;$('#rp').onclick=()=>say(d.k,c.rate);go();if(!A)say(d.k,c.rate)});
  if(A)await say(d.k,c.rate)};
 const end=()=>{stop();app.innerHTML=`<h1>結果<small>${stg?'ステージ'+stg:'復習'}・${mode==='q'?'クイズ':'練習'}</small></h1><p class="score">${ok} / ${L.length}</p>${ng.length?`<h2>もう一度練習したい文</h2>${ng.map(d=>`<div class="rv"><b>${d.k}</b>　${d.y}<br>${d.j}</div>`).join('')}`:'<p>全部できました！次のステージへ進みましょう。</p>'}<div class="row"><button class="card" id="ag">もう一度</button><button class="card" id="hm">ホームへ</button></div>`;$('#ag').onclick=()=>run(stg,rv);$('#hm').onclick=home};
 item()}
const syl=(ci,vi)=>String.fromCharCode(0xAC00+(ci*21+vi)*28);
function chart(){stop();const c=st.cfg;
 app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>ハングル文字表</span></div><h1>ハングル文字表<small>タップで発音を聞く</small></h1><h2>母音（まず12個）</h2><div class="g5">${VOW.map((v,j)=>`<button class="hb" data-v="${j}"><span class="ko">${v[0]}</span>${v[2]}</button>`).join('')}</div><h2>子音（19個）</h2><div class="g5">${CON.map((r,j)=>`<button class="hb" data-c="${j}"><span class="ko">${r[0]}</span>${r[2].split(' ')[0]}</button>`).join('')}</div><div class="rv" id="cm">文字をタップしてください。</div><p class="foot">子音＋母音で1文字になります（例：ㄱ＋ㅏ＝가）。子音をタップすると、母音との組み合わせが出ます。</p>`;
 $('#bk').onclick=e=>{e.preventDefault();stop();back()};
 document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=VOW[+b.dataset.v];say(syl(11,v[1]),c.rate);$('#cm').innerHTML=`<b>${v[0]}</b>＝${v[2]}　${v[3]}`});
 document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const r=CON[+b.dataset.c],k=r[2].split(' ');say(syl(r[1],0),c.rate);
  $('#cm').innerHTML=`<b>${r[0]}</b>　${r[3]}<div class="g6">${COMBO.map(v=>`<button class="hb" data-s="${syl(r[1],v[1])}"><span class="ko">${syl(r[1],v[1])}</span>${k[v[2]]}<br><small>${ktag(r,v[0])}</small></button>`).join('')}</div>`;
  document.querySelectorAll('[data-s]').forEach(x=>x.onclick=()=>say(x.dataset.s,c.rate))})}
function hquiz(){stop();const c=st.cfg,my=tok,alive=()=>my===tok;let i=0,ok=0;
 const pool=CON.slice(0,14).flatMap(r=>COMBO.map(v=>[r,v])),Q=sh(pool).slice(0,8),S=x=>syl(x[0][1],x[1][1]);
 const item=async()=>{if(!alive())return;if(i>=Q.length)return end();const q=Q[i],cs=S(q);
  const opts=sh([q,...sh(pool.filter(x=>S(x)!==cs&&(x[0]===q[0]||x[1]===q[1]))).filter((x,j,a)=>a.findIndex(y=>S(y)===S(x))===j).slice(0,3)]);
  app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>聞き取りクイズ　${i+1} / ${Q.length}</span></div><div class="q">🔊 聞こえた文字はどれ？</div><button class="play" id="pl">▶ もう一度聞く</button><div class="ch" id="cc">${opts.map((x,j)=>`<button data-j="${j}" style="font-size:1.8rem;text-align:center">${S(x)}</button>`).join('')}</div><div id="fb"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();stop();back()};$('#pl').onclick=()=>say(cs,.7);
  document.querySelectorAll('#cc button').forEach(b=>b.onclick=()=>{const g=S(opts[+b.dataset.j])===cs;document.querySelectorAll('#cc button').forEach((x,k)=>{x.disabled=true;if(S(opts[k])===cs)x.classList.add('ok');else if(x===b)x.classList.add('ng')});g&&ok++;
   $('#fb').innerHTML=`<div class="exp ${g?'g':'b'}"><b>${g?'正解！':'不正解'}</b>　${cs}＝${q[0][2].split(' ')[q[1][2]]}${ktag(q[0],q[1][0])?'（'+ktag(q[0],q[1][0])+'）':''}</div><button class="next">${i+1<Q.length?'次へ':'結果を見る'}</button>`;$('.next').onclick=()=>{i++;item()}});
  await say(cs,.7)};
 const end=()=>{const z=st.s.hq=st.s.hq||{n:0,sum:0};z.n++;z.sum+=Math.round(100*ok/Q.length);save();app.innerHTML=`<h1>結果<small>ハングル聞き取り</small></h1><p class="score">${ok} / ${Q.length}</p><div class="row"><button class="card" id="ag">もう一度</button><button class="card" id="hm">ホームへ</button></div>`;$('#ag').onclick=hquiz;$('#hm').onclick=home};
 item()}
const DG='영일이삼사오육칠팔구',sino=n=>{const t=Math.floor(n/10),o=n%10;return(t?(t===1?'십':DG[t]+'십'):'')+(o?DG[o]:'')};
const wonK=n=>{const u=(v,w)=>v?(v===1?w:DG[v]+w):'';return u(Math.floor(n/1e4),'만')+u(Math.floor(n%1e4/1e3),'천')+u(Math.floor(n%1e3/100),'백')};
function ntable(){stop();const c=st.cfg,V=[1,2,3,4,5,6,7,8,9,10,100,1000,10000];
 app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>数字表</span></div><h1>数字表<small>タップで発音を聞く</small></h1><h2>漢数詞（値段・日付・電話番号・分）</h2><div class="g5">${SINO.slice(0,13).map((x,j)=>`<button class="hb" data-t="${x[0]}"><span class="ko">${x[0]}</span>${V[j].toLocaleString()}<br>${x[1]}</button>`).join('')}</div><h2>固有語（個数・人数・〜時）</h2><div class="g5">${NAT.map((x,j)=>`<button class="hb" data-t="${x[0]}"><span class="ko">${x[0]}</span>${j+1}<br>${x[1]}</button>`).join('')}</div><h2>使い分けのルール</h2>${NRULES.map(t=>`<div class="rv">${t}</div>`).join('')}`;
 $('#bk').onclick=e=>{e.preventDefault();stop();back()};document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>say(b.dataset.t,c.rate))}
function nmenu(){stop();app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>数字・値段クイズ</span></div><h1>数字・値段クイズ</h1><button class="card" data-k="n"><b>固有語 1〜10</b><span>하나・둘・셋… を聞いて数字を選ぶ</span><em>${acc('nn')}</em></button><button class="card" data-k="s"><b>漢数詞 1〜99</b><span>삼십오 などを聞いて数字を選ぶ</span><em>${acc('ns')}</em></button><button class="card" data-k="w"><b>値段（ウォン）</b><span>삼만 오천 원 などを聞いて金額を選ぶ</span><em>${acc('nw')}</em></button>`;
 $('#bk').onclick=e=>{e.preventDefault();back()};document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>nquiz(b.dataset.k))}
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
function smenu(){stop();app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>場面別の会話</span></div><h1>場面別の会話<small>相手のセリフを聞いて、正しい返事を選ぼう</small></h1>${SCENES.map((x,j)=>`<button class="card" data-i="${j}"><b>${x.n}（${x.t.length}やりとり）</b><span>${x.d}</span><em>${acc('sc'+x.n)}</em></button>`).join('')}<p class="foot">セリフが聞き取れないときは「セリフを表示」で確認できます。</p>`;
 $('#bk').onclick=e=>{e.preventDefault();back()};document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>scene(+b.dataset.i))}
function scene(si){stop();const c=st.cfg,S=SCENES[si],my=tok,alive=()=>my===tok;let i=0,ok=0;
 const item=async()=>{if(!alive())return;if(i>=S.t.length)return end();const t=S.t[i],right=t[3][0],opts=sh(t[3]);
  app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>${S.n}　${i+1} / ${S.t.length}</span></div><div class="q"><small style="text-align:left">${S.d}</small><div style="margin-top:6px">相手：<b>🔊 聞いてください</b></div><div id="qt" hidden><div class="ko" style="font-size:1.4rem">${t[0]}</div>${c.kana?`<div class="ka">${t[1]}</div>`:''}<div>${t[2]}</div></div></div><div class="row"><button class="play" id="pl">▶ もう一度聞く</button><button class="play" id="sw">セリフを表示</button></div><p class="foot">あなたの返事は？</p><div class="ch" id="cc">${opts.map((x,j)=>`<button data-j="${j}"><b>${x[0]}</b>${c.kana?'<br>'+x[1]:''}<br><small>${x[2]}</small></button>`).join('')}</div><div id="fb" aria-live="polite"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();stop();smenu()};$('#pl').onclick=()=>say(t[0],c.rate);$('#sw').onclick=()=>{$('#qt').hidden=!$('#qt').hidden};
  document.querySelectorAll('#cc button').forEach(b=>b.onclick=()=>{const g=opts[+b.dataset.j]===right;document.querySelectorAll('#cc button').forEach((x,k)=>{x.disabled=true;if(opts[k]===right)x.classList.add('ok');else if(x===b)x.classList.add('ng')});g&&ok++;$('#qt').hidden=false;
   $('#fb').innerHTML=`<div class="exp ${g?'g':'b'}"><b>${g?'正解！':'おしい！'}</b>　${t[4]}</div><div class="row"><button class="play" id="rp">▶ 返事を聞く</button><button class="play" id="sp">🎤 言ってみる</button></div><div id="sr"></div><button class="next">${i+1<S.t.length?'次へ':'結果を見る'}</button>`;
   $('#rp').onclick=()=>say(right[0],c.rate);$('.next').onclick=()=>{i++;item()};
   $('#sp').onclick=async()=>{$('#sr').innerHTML='<div class="exp g">🎤 正しい返事を声に出してください…（6秒）</div>';const r=await listen();if(!alive())return;
    $('#sr').innerHTML=r===null?'<div class="exp b">この端末は音声認識に未対応です。「返事を聞く」をまねして言ってみましょう。</div>':!r.length?`<div class="exp b">${r.err||'声を認識できませんでした。'}</div>`:(()=>{const m=Math.max(...r.map(x=>sim(x,right[0])));return`<div class="exp ${m>=70?'g':'b'}">認識結果：${r[0]}<br>認識の一致度 ${m}点　${m>=70?'通じました！':'もう一度、まねしてみましょう。'}</div>`})()};});
  await say(t[0],c.rate)};
 const end=()=>{const k='sc'+S.n,z=st.s[k]=st.s[k]||{n:0,sum:0};z.n++;z.sum+=Math.round(100*ok/S.t.length);save();app.innerHTML=`<h1>結果<small>${S.n}</small></h1><p class="score">${ok} / ${S.t.length}</p><div class="row"><button class="card" id="ag">もう一度</button><button class="card" id="hm">場面の一覧へ</button></div>`;$('#ag').onclick=()=>scene(si);$('#hm').onclick=smenu};
 item()}
function skmenu(){stop();const G=[...new Set(SPEAK.map(x=>x.sc))];
 app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>自分から話しかける</span></div><h1>自分から話しかける<small>日本語の指示を見て、韓国語で言ってみよう</small></h1><button class="card" data-i="-1"><b>ミックス（10問）</b><span>全場面からランダムに出題</span><em>${acc('spx')}</em></button>${G.map((g,j)=>`<button class="card" data-i="${j}"><b>${g}（${SPEAK.filter(x=>x.sc===g).length}問）</b><em>${acc('sp'+g)}</em></button>`).join('')}<p class="foot">ヒントなし＝★3、カナのヒント＝★2、ハングル表示＝★1。言えたら相手が返事をします。</p>`;
 $('#bk').onclick=e=>{e.preventDefault();back()};document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>skrun(+b.dataset.i))}
function skrun(gi){stop();const c=st.cfg,G=[...new Set(SPEAK.map(x=>x.sc))],my=tok,alive=()=>my===tok,key='sp'+(gi<0?'x':G[gi]);
 const L=sh(gi<0?SPEAK:SPEAK.filter(x=>x.sc===G[gi])).slice(0,gi<0?10:8);let i=0,pts=0,selfN=0;
 const item=()=>{if(!alive())return;if(i>=L.length)return end();const d=L[i];let h=0,ok=false;
  app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>${gi<0?'ミックス':G[gi]}　${i+1} / ${L.length}</span></div><div class="q"><small>${d.sc}</small><div style="font-size:1.15rem;margin:6px 0"><b>${d.g}</b></div><div id="hn"></div></div><div class="row"><button class="play" id="mic">🎤 話す</button><button class="play" id="hint">💡 ヒント</button></div><div id="fb" aria-live="polite"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();stop();skmenu()};
  const win=(tr,self)=>{if(ok)return;ok=true;pts+=3-h;if(self)selfN++;$('#mic').disabled=$('#hint').disabled=true;
   $('#fb').innerHTML=`<div class="exp g"><b>${'★'.repeat(3-h)}${'☆'.repeat(h)}</b>　言えました！${tr?'<br>認識結果：'+tr:''}</div><div class="exp">相手：<b>${d.rk}</b>　${d.ry}<br>${d.rj}</div><div class="exp g">${d.e}</div><button class="next">${i+1<L.length?'次へ':'結果を見る'}</button>`;$('.next').onclick=()=>{i++;item()};say(d.rk,c.rate)};
  $('#hint').onclick=()=>{if(ok)return;h=Math.min(2,h+1);$('#hn').innerHTML=h===1?`<div class="ka">${d.y}</div>`:`<div class="ko" style="font-size:1.5rem">${d.k}</div><div class="ka">${d.y}</div><div>${d.j}</div>`;if(h===2)say(d.k,c.rate)};
  $('#mic').onclick=async()=>{const fb=$('#fb');fb.innerHTML='<div class="exp g">🎤 韓国語で言ってください…（6秒）</div>';const r=await listen();if(!alive()||ok)return;
   if(r===null){fb.innerHTML=`<div class="exp b">この端末は音声認識に未対応です。自分で判定してください。</div><div class="row"><button class="play" id="yes">言えた</button><button id="no">もう一度</button></div>`;$('#yes').onclick=()=>win('',true);$('#no').onclick=()=>{fb.innerHTML=''};return}
   if(!r.length){fb.innerHTML=`<div class="exp b">${r.err||'声を認識できませんでした。もう一度、はっきり話してみましょう。'}</div>`;return}
   const m=Math.max(...r.map(t=>sim(t,d.k)));if(m>=70)win(r[0]);else fb.innerHTML=`<div class="exp b">認識結果：${r[0]}<br>認識の一致度 ${m}点　もう一度、またはヒントを使ってみましょう。</div>`}};
 const end=()=>{const kk=selfN?'self':key,z=st.s[kk]=st.s[kk]||{n:0,sum:0};z.n++;z.sum+=Math.round(100*pts/(3*L.length));save();app.innerHTML=`<h1>結果<small>自分から話しかける</small></h1><p class="score">★ ${pts} / ${3*L.length}</p><p>ヒントなしで言えるほど星が増えます。</p><div class="row"><button class="card" id="ag">もう一度</button><button class="card" id="hm">一覧へ</button></div>`;$('#ag').onclick=()=>skrun(gi);$('#hm').onclick=skmenu};
 item()}
const VL={'ㅓ':'口大','ㅗ':'口丸','ㅜ':'突出','ㅡ':'横'},ktag=(r,vj)=>((r[3].startsWith('激音')?'激 ':r[3].startsWith('濃音')?'濃 ':'')+(VL[vj]||'')).trim();
const syf=(c,v,f)=>String.fromCharCode(0xAC00+(c*21+v)*28+(f||0)),ini=j=>CON.find(r=>r[0]===j),rn=n=>Math.floor(Math.random()*n);
function rwmenu(){stop();app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>読み書き</span></div><h1>ハングルの読み書き<small>パッチムと連音をマスター</small></h1><button class="card" id="r1"><b>パッチム表とルール</b><span>終声の7つの音と、つなげ読みの規則</span></button><button class="card" id="r2"><b>パッチム聞き取りクイズ</b><span>音を聞いて、終声を選ぶ（${acc('rp')}）</span></button><button class="card" id="r3"><b>連音の読みクイズ</b><span>つなげ読みの正しい発音を選ぶ（${acc('rl')}）</span></button><button class="card" id="r4"><b>ハングル組み立て（書き取り）</b><span>聞いた音を、子音・母音・終声から組み立てる（${acc('rb')}）</span></button>`;
 $('#bk').onclick=e=>{e.preventDefault();back()};$('#r1').onclick=ptable;$('#r2').onclick=()=>rquiz('p');$('#r3').onclick=()=>rquiz('l');$('#r4').onclick=()=>rquiz('b')}
function ptable(){stop();const c=st.cfg;app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>パッチム表</span></div><h1>パッチム表<small>タップで発音</small></h1>${PAT.map(r=>`<div class="rv"><b style="font-size:1.4rem">${r[0]}</b>　同じ音の文字：${r[1]}<br>${r[2]}<br><button class="hb" data-s="${r[3]}" style="width:auto;padding:6px 12px"><span class="ko" style="display:inline;font-size:1.3rem">${r[3]}</span>　${r[4]}（${r[5]}）▶</button></div>`).join('')}<h2>ルール</h2>${RULES2.map(t=>`<div class="rv">${t}</div>`).join('')}`;
 $('#bk').onclick=e=>{e.preventDefault();rwmenu()};document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>say(b.dataset.s,c.rate))}
function rquiz(kind){stop();const c=st.cfg,my=tok,alive=()=>my===tok,N=8,key='r'+kind;let i=0,ok=0;
 const FJ=['ㄱ','ㄴ','ㄷ','ㄹ','ㅁ','ㅂ','ㅇ'],IN=['ㄱ','ㄴ','ㄷ','ㄹ','ㅁ','ㅂ','ㅅ','ㅇ','ㅈ','ㅎ'],VO=[['ㅏ',0,0],['ㅗ',8,4],['ㅜ',13,2],['ㅣ',20,1]],FN=['','ㄱ','ㄴ','ㄹ','ㅁ','ㅂ'];
 const LQ=sh(LIAISON).slice(0,N),head=()=>`<div class="bar"><a href="#" id="bk">← 戻る</a><span>${i+1} / ${N}</span></div>`,nx=()=>`<button class="next">${i+1<N?'次へ':'結果を見る'}</button>`;
 const next=()=>{$('.next').onclick=()=>{i++;item()}};
 const pick=(opts,right,lab,fb)=>{document.querySelectorAll('#cc button').forEach(b=>b.onclick=()=>{const g=opts[+b.dataset.j]===right;document.querySelectorAll('#cc button').forEach((x,k)=>{x.disabled=true;if(opts[k]===right)x.classList.add('ok');else if(x===b)x.classList.add('ng')});g&&ok++;$('#fb').innerHTML=`<div class="exp ${g?'g':'b'}"><b>${g?'正解！':'おしい！'}</b>　${fb}</div>${nx()}`;next()})};
 const item=async()=>{if(!alive())return;if(i>=N)return end();
  if(kind==='p'){const f=FJ[rn(7)],r=CON[rn(14)],v=COMBO[rn(6)],ans=syf(r[1],v[1],FI[f]),pool=FJ.filter(x=>x!==f&&!(f==='ㄴ'&&x==='ㅇ')&&!(f==='ㅇ'&&x==='ㄴ')&&!(f==='ㄷ'&&x==='ㄹ')&&!(f==='ㄹ'&&x==='ㄷ')),o=sh([f,...sh(pool).slice(0,3)]).map(x=>syf(r[1],v[1],FI[x])),kana=r[2].split(' ')[v[2]]+FK[f];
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
const tdy=Common.today,addD=Common.addDays,IV=Common.IV,isDue=(d,T)=>Common.isDue(st,d.id,T),streak=()=>Common.streak(st);
function dcard(){const T=tdy(),S=st.today,done=S&&S.d===T&&S.i>=S.ids.length,nd=DATA.filter(d=>isDue(d,T)).length;
 return `<button class="card" id="dy" style="border:2px solid var(--ac)"><b>📅 今日の5問${done?'　✓ 完了':''}</b><span>苦手な文から、毎日5問だけ復習</span><em>連続 ${streak()}日　復習待ち ${nd}文</em></button>`}
function pick5(T){return Common.pick(st,DATA,T,5,hgLen)}
function daily(fresh){stop();const T=tdy(),c=st.cfg,my=tok,alive=()=>my===tok;
 if(fresh||!st.today||st.today.d!==T){st.today={d:T,ids:pick5(T),i:0,ok:0};save()}
 const S=st.today,L=S.ids.map(id=>DATA.find(d=>d.id===id));
 const item=async()=>{if(!alive())return;if(S.i>=L.length)return end();const d=L[S.i],A=S.i%2===0,opts=sh([d,...sh(DATA.filter(x=>x.id!==d.id&&x.j!==d.j)).slice(0,3)]),r0=st.rv[d.id];
  app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>今日の5問　${S.i+1} / ${L.length}</span></div><div class="q"><small>${r0?'復習 '+(st.miss[d.id]?'（苦手）':''):'新しい文'}</small><div>${A?'🔊 聞いて、意味を選んでください':`<b>${d.j}</b><br><small>韓国語はどれ？</small>`}</div></div>${A?'<button class="play" id="pl">▶ もう一度聞く</button>':''}<div class="ch" id="cc">${opts.map((x,j)=>`<button data-j="${j}">${'ABCD'[j]}. ${A?x.j:x.k+'<br><small>'+x.y+'</small>'}</button>`).join('')}</div><div id="fb" aria-live="polite"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();stop();back()};if(A)$('#pl').onclick=()=>say(d.k,c.rate);
  document.querySelectorAll('#cc button').forEach(b=>b.onclick=()=>{const g=opts[+b.dataset.j]===d;document.querySelectorAll('#cc button').forEach((x,k)=>{x.disabled=true;if(opts[k]===d)x.classList.add('ok');else if(x===b)x.classList.add('ng')});
   const r=Common.review(st,d.id,g,T);if(g)S.ok++;S.i++;Common.markDay(st,T);save();
   $('#fb').innerHTML=`<div class="exp ${g?'g':'b'}"><b>${g?'正解！':'おしい！'}</b>　${g?'次の復習は '+IV[r.b-1]+'日後':'明日もう一度出ます'}<br><b>${d.k}</b>　${d.y}<br>${d.j}　${d.e}</div><div class="row"><button class="play" id="rp">▶ 聞く</button><button class="play" id="sp">🎤 言ってみる</button></div><div id="sr"></div><button class="next">${S.i<L.length?'次へ':'結果を見る'}</button>`;
   $('#rp').onclick=()=>say(d.k,c.rate);$('.next').onclick=item;
   $('#sp').onclick=async()=>{$('#sr').innerHTML='<div class="exp g">🎤 声に出してください…（6秒）</div>';const t=await listen();if(!alive())return;$('#sr').innerHTML=t===null?'<div class="exp b">この端末は音声認識に未対応です。お手本をまねして言ってみましょう。</div>':!t.length?`<div class="exp b">${t.err||'声を認識できませんでした。'}</div>`:(()=>{const m=Math.max(...t.map(x=>sim(x,d.k)));return`<div class="exp ${m>=70?'g':'b'}">認識結果：${t[0]}　認識の一致度 ${m}点</div>`})()};
   say(d.k,c.rate)});
  if(A)await say(d.k,c.rate)};
 const end=()=>{Common.markDay(st,T);save();
  app.innerHTML=`<h1>今日の5問<small>おつかれさまでした</small></h1><p class="score">${S.ok} / ${L.length}</p><p>連続 <b>${streak()}</b> 日</p>${L.map(d=>{const r=st.rv[d.id]||{b:0};return`<div class="rv"><b>${d.k}</b>　${d.y}<br>${d.j}　<small>${r.b?'次の復習：'+IV[r.b-1]+'日後':'明日もう一度'}</small></div>`}).join('')}<div class="row"><button class="card" id="more">もう5問</button><button class="card" id="hm">ホームへ</button></div><p class="foot">毎日少しずつ続けるのがコツです。正解を重ねるほど、復習の間隔がのびます（1→3→7→14→30日）。</p>`;
  $('#more').onclick=()=>daily(true);$('#hm').onclick=home};
 item()}
// 録音（音声認識とは同時に使わない）。maxMs で自動停止。マイクは停止時に必ず解放する
function recClip(maxMs){return new Promise(async res=>{
 if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder))return res({err:'この環境では録音できません。Safari／Chrome で開いてください。'});
 let mic;try{mic=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){return res({err:'マイクを使えませんでした。マイクの許可を確認してください。'})}
 const ch=[],r=new MediaRecorder(mic);let tm;curRec={r};
 r.ondataavailable=e=>e.data&&e.data.size&&ch.push(e.data);
 r.onstop=()=>{clearTimeout(tm);mic.getTracks().forEach(t=>t.stop());curRec=null;res({url:URL.createObjectURL(new Blob(ch,{type:r.mimeType||'audio/mp4'}))})};
 tm=setTimeout(()=>{if(r.state==='recording')r.stop()},maxMs);r.start()})}
// ことば一覧（発音練習）：共通部品 Common.words
const WORDS=Common.words({DATA,groups:STG.map(g=>[g[0],g[1]]),gid:d=>d.s,text:d=>d.k,read:d=>d.y,mean:d=>d.j,tip:d=>d.e,spk:d=>d.k,st:()=>st,save,say,listen,sim,rec:recClip,recStop:()=>{if(curRec){try{curRec.r.stop()}catch(e){}return true}return false},tok:()=>tok,stop,wait,rate:()=>st.cfg.rate,home:()=>home()});
home();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');

// ハングルの要素に lang を付ける
new MutationObserver(()=>document.querySelectorAll('.ko:not([lang])').forEach(e=>e.lang='ko')).observe(document.body,{childList:true,subtree:true});document.querySelectorAll('.ko').forEach(e=>e.lang='ko');
