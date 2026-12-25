// 緊急フレーズ（内蔵データ。通信なしで表示）
const EMG=(()=>{
const TL='ko',D={"tel": [["警察", 112], ["救急・消防", 119]], "rows": [["助けてください", "도와주세요.", "", "トワジュセヨ。"], ["救急車を呼んでください", "구급차를 불러 주세요.", "", "クグプチャルル ブルロ ジュセヨ。"], ["警察を呼んでください", "경찰을 불러 주세요.", "", "キョンチャルル ブルロ ジュセヨ。"], ["病院に行きたいです", "병원에 가고 싶어요.", "", "ピョンウォネ ガゴ シポヨ。"], ["ここが痛いです", "여기가 아파요.", "", "ヨギガ アパヨ。"], ["これにアレルギーがあります", "이것에 알레르기가 있어요.", "", "イゴセ アルレルギガ イッソヨ。"], ["パスポートをなくしました", "여권을 잃어버렸어요.", "", "ヨグォヌル イロボリョッソヨ。"], ["財布を盗まれました", "지갑을 도둑맞았어요.", "", "チガブル ドドゥンマジャッソヨ。"], ["道に迷いました", "길을 잃었어요.", "", "キルル イロッソヨ。"], ["トイレはどこですか", "화장실이 어디예요?", "", "ファジャンシリ オディイェヨ?"], ["この住所へ行ってください", "이 주소로 가 주세요.", "", "イ ジュソロ ガ ジュセヨ。"], ["言葉がよく分かりません", "한국어를 잘 못해요.", "", "ハングゴルル ジャル モテヨ。"], ["日本語が話せる人はいますか", "일본어 할 수 있는 사람 있어요?", "", "イルボノ ハル ス インヌン サラム イッソヨ?"]]};
function open(){stop();lastSec=null;
 app.innerHTML=`<div class="bar"><a href="#" id="bk">← ホーム</a><span>緊急フレーズ</span></div>
<p>${D.tel.map(x=>`<a href="tel:${x[1]}" style="color:var(--ac);margin-right:16px">📞 ${x[0]} ${x[1]}</a>`).join('')}</p>${D.rows.map((e,i)=>`<button class="card" data-e="${i}"><b>${e[0]}</b><span lang="${TL}">${e[1]}</span></button>`).join('')}`;
 $('#bk').onclick=e=>{e.preventDefault();home()};
 document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>show(D.rows[+b.dataset.e]));scrollTo(0,0)}
function show([ja,t,py,kana]){stop();
 app.innerHTML=`<div class="bar"><a href="#" id="bk">← 一覧</a><span>緊急フレーズ</span></div><p>${ja}</p><div class="ko" lang="${TL}" style="font-size:2rem">${t}</div>
${py?`<div class="ka">${py}</div>`:''}${st.cfg.kana?`<div class="ka">${kana}</div>`:''}
<button class="next" id="big">📱 相手に大きく見せる</button><button class="play" id="s1">▶ 聞く</button><button class="play" id="s2">▶ ゆっくり</button>`;
 $('#bk').onclick=e=>{e.preventDefault();open()};
 $('#s1').onclick=()=>say(t,st.cfg.rate);$('#s2').onclick=()=>say(t,.6);
 $('#big').onclick=()=>{const d=document.createElement('div');d.lang=TL;d.style.cssText='position:fixed;inset:0;z-index:20;background:#fff;color:#000;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;overflow:auto;font-size:2.6rem;font-weight:700';d.textContent=t;d.onclick=()=>d.remove();hooks.push(()=>d.remove());document.body.appendChild(d)};scrollTo(0,0)}
return{open}})();
