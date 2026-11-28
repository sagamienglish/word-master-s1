let targets=['consider','provide','suggest','protect','depend','increase','allow','prevent','require','develop'].map(w=>window.exampleQuestions.find(e=>e.en===w));
const bosses=[
 {name:'石竜ガルド',image:'assets/boss-stone-dragon-anime.png',music:'boss1.mp3',battlefield:'grotto'},
 {name:'炎鳥イグニス',image:'assets/companions/flare-phoenix-stage-3.png',music:'boss2.mp3',battlefield:'ridge'},
 {name:'符狼ルーン',image:'assets/companions/rune-wolf-stage-3.png',music:'boss3.mp3',battlefield:'forest'}
];
let selectedBoss=0,musicOn=false;
let index=0,bossHp=100,allyHp=100,hints=2,letters=[],marks=[],cursor=0,phase='question',assisted=false,deadline=0,nextTimer,clearTimer;
const el=id=>document.getElementById(id);
const dailyBridge=new URLSearchParams(location.search).get('daily')==='1' && window.parent!==window ? window.parent.dailyBossBridge : null;
let dailyStarted=false;
if(dailyBridge){const setup=dailyBridge.getSetup();targets=window.exampleQuestions.filter(e=>e.cat===setup.category).sort(()=>Math.random()-.5).slice(0,10);el('ally').querySelector('img').src=setup.image;el('ally').querySelector('img').alt=setup.name;document.querySelector('.stats.left strong').textContent=setup.name;document.querySelector('header p').textContent='勝利は１日１回 · 挑戦は最大５回';document.querySelector('#selection > div > p:last-child').textContent=`あと${setup.remaining}回挑戦できます。開始すると１回使います。`;document.querySelector('#result > div > p:last-of-type').textContent='';el('result').querySelector('button').textContent='ホームに戻る';}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function answer(){const e=targets[index];return (highlightExampleWord(e,e).match(/<strong>(.*?)<\/strong>/)?.[1]||e.answer).toLowerCase()}
function hp(){for(const [who,n]of [['ally',allyHp],['boss',bossHp]]){el(who+'-hp').style.width=n+'%';el(who+'-label').textContent=`HP ${n} / 100`}}
function animate(id,c){el(id).classList.remove(c,'hurting','casting','attacking','helping');void el(id).offsetWidth;el(id).classList.add(c)}
function slots(){el('slots').innerHTML=letters.map((c,i)=>`<button onclick="select(${i})" class="${marks[i]||''} ${i===cursor?'current':''}" aria-label="${i+1}文字目 ${c||'空欄'}" ${phase==='question'?'':'disabled'}>${c||'＿'}</button>`).join('')}
function select(i){if(phase!=='question')return;cursor=i;slots()}
function empty(from=0){for(let i=from;i<letters.length;i++)if(!letters[i])return i;for(let i=0;i<from;i++)if(!letters[i])return i;return letters.length}
function type(c){if(phase!=='question'||cursor>=letters.length)return;letters[cursor]=c;marks[cursor]='';cursor=empty(cursor+1);slots()}
function erase(){if(phase!=='question')return;let i=cursor;if(i>=letters.length||!letters[i]){i=Math.min(i-1,letters.length-1);while(i>=0&&!letters[i])i--}if(i<0)return;letters[i]='';marks[i]='';cursor=i;slots()}
function controls(disabled){for(const b of document.querySelectorAll('#keys button,#delete,#submit,#giveup'))b.disabled=disabled;el('hint').disabled=disabled||hints===0;el('hint').textContent=`相棒に文字ヒント · ${hints}回`}
function render(){clearTimeout(nextTimer);clearTimeout(clearTimer);phase='question';assisted=false;letters=Array(answer().length).fill('');marks=letters.slice();cursor=0;const e=targets[index];el('counter').textContent=`QUESTION ${index+1} / ${targets.length}`;el('sentence').innerHTML=highlightExampleWord(e,e).replace(/<strong>.*?<\/strong>/,'<b>［ … ］</b>');el('translation').textContent=e.jp||e.translation||e.ja||'';el('count').textContent=`${letters.length}文字`;el('feedback').textContent='';controls(false);slots();hp();deadline=Date.now()+35000;tick();animate('question','arriving');animate('boss','casting')}
function tick(){if(!['question','checking'].includes(phase))return;const s=Math.max(0,Math.ceil((deadline-Date.now())/1000));el('time-fill').style.width=(s/35*100)+'%';el('timer').setAttribute('aria-valuenow',s);el('timer').setAttribute('aria-valuetext',`残り${s}秒`);el('time-status').textContent='';el('timer').classList.toggle('urgent',s<=10);if(!s)hurt('時間切れ')}
function hint(){if(phase!=='question'||!hints)return;const i=empty();if(i>=letters.length)return;hints--;assisted=true;letters[i]=answer()[i];marks[i]='good';cursor=empty();el('feedback').textContent='相棒が１文字教えてくれた！';controls(false);slots();animate('ally','helping')}
function effect(c){const d=document.createElement('div');d.className=c;d.setAttribute('aria-hidden','true');el('stage').append(d);setTimeout(()=>d.remove(),2700);return d}
function damage(n,friendly){const d=effect('damage'+(friendly?' friendly':''));d.textContent='−'+n}
function check(){if(phase!=='question')return;if(letters.some(c=>!c)){el('feedback').textContent='すべての文字を入力しよう。';return}const a=answer();marks=letters.map((c,i)=>c===a[i]?'good':'bad');phase='checking';slots();controls(true);if(marks.includes('bad')){assisted=true;el('feedback').textContent='緑の文字は正解。赤い文字だけ、もう一度。';clearTimer=setTimeout(()=>{if(phase!=='checking')return;letters=letters.map((c,i)=>marks[i]==='bad'?'':c);marks=marks.map(m=>m==='bad'?'':m);cursor=empty();phase='question';controls(false);slots()},900);return}phase='correct';const n=assisted?20:24;bossHp=Math.max(0,bossHp-n);hp();el('time-status').textContent='正解！';el('feedback').textContent=bossHp?'攻撃成功！ 次の問題へ…':bosses[selectedBoss].name+'を倒した！';animate('ally','attacking');effect('shot');setTimeout(()=>{hitActor('boss');damage(n,false)},550);if(window.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(a);u.lang='en-US';speechSynthesis.speak(u)}nextTimer=setTimeout(()=>bossHp===0?finish(true):advance(),bossHp===0?850:2800)}
function hurt(reason){if(!['question','checking'].includes(phase))return;clearTimeout(clearTimer);phase='damaged';controls(true);allyHp=Math.max(0,allyHp-34);hp();letters=Array.from(answer());marks=letters.map(()=> '');slots();el('time-status').textContent=reason;el('feedback').textContent=`${reason}。相棒に34ダメージ。正しいスペルを確認しよう。`;animate('boss','casting');effect('shot enemy-shot');setTimeout(()=>{hitActor('ally');damage(34,true)},550);nextTimer=setTimeout(()=>allyHp===0?finish(false):advance(),allyHp===0?2200:3200)}
function advance(){if(index===targets.length-1){finish(false);return}index++;render()}
function finish(won){if(dailyBridge&&won)dailyBridge.reward();phase='finished';stopMusic();clearTimeout(nextTimer);clearTimeout(clearTimer);controls(true);if(won){animate('boss','defeated');effect('wave');effect('light');for(let i=0;i<32;i++){const d=effect('particle');d.style.setProperty('--angle',i*11.25+'deg');d.style.setProperty('--delay',(i%5)*.05+'s')}}el('result-title').textContent=won?'BOSS CLEAR!':allyHp===0?'また挑戦しよう':'あと一歩！';el('result-text').textContent=won?'ブルードラゴンと'+bosses[selectedBoss].name+'を撃破！':'確認した単語を覚えて、相棒と再挑戦しよう。';el('reward').textContent=won?'＋30 EXP':'再挑戦で撃破を目指そう';setTimeout(()=>{el('result').classList.remove('hidden');el('result').querySelector('button').focus()},won?2400:300)}
for(const row of ['qwertyuiop','asdfghjkl','zxcvbnm']){const d=document.createElement('div');d.className='key-row';for(const c of row){const b=document.createElement('button');b.textContent=c;b.onclick=()=>type(c);d.append(b)}el('keys').append(d)}
document.addEventListener('keydown',e=>{if(e.repeat||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||phase!=='question'||e.target.matches('input,select'))return;if(/^[a-z]$/i.test(e.key)){e.preventDefault();type(e.key.toLowerCase())}else if(e.key==='Backspace'){e.preventDefault();erase()}else if(e.key==='Enter'){e.preventDefault();check()}});
chooseAgain();const timer=setInterval(tick,200);window.addEventListener('pagehide',()=>{stopMusic();clearInterval(timer);clearTimeout(nextTimer);clearTimeout(clearTimer)});


function hitActor(who){animate(who,'hurting');animate('stage','impact-shake');effect('impact-ring '+(who==='ally'?'ally-impact':'boss-impact'));effect('impact-flash '+(who==='ally'?'ally-impact':'boss-impact'))}
function stopMusic(){musicOn=false;el('bgm').pause();updateMusicButton()}
function updateMusicButton(){el('music-toggle').textContent=musicOn?'BGM オン':'BGM オフ';el('music-toggle').setAttribute('aria-pressed',String(musicOn))}
async function playMusic(){try{await el('bgm').play();musicOn=true;el('music-status').textContent='';updateMusicButton()}catch{musicOn=false;el('music-status').textContent='BGM オンを押して再生';updateMusicButton()}}
function toggleMusic(){if(musicOn)stopMusic();else playMusic()}
function setVolume(n){el('bgm').volume=Number(n)/100}
function pickBoss(i){
 selectedBoss=i;
 const boss=bosses[i];
 const battlefields=[boss.battlefield,boss.battlefield,'meadow','ravine'];
 el('stage').dataset.battlefield=battlefields[Math.floor(Math.random()*battlefields.length)];
 el('boss').src=boss.image;
 el('boss').alt=boss.name;
 el('boss-name').textContent=boss.name;
 el('bgm').src=boss.music;
 el('bgm').load();
 document.querySelectorAll('.boss-option').forEach((b,j)=>{
  b.classList.toggle('selected',i===j);
  b.setAttribute('aria-pressed',String(i===j));
 });
}
function chooseAgain(){if(dailyBridge&&dailyStarted){window.parent.closeDailyBoss();return}stopMusic();clearTimeout(nextTimer);clearTimeout(clearTimer);if(window.speechSynthesis)speechSynthesis.cancel();phase='selection';el('result').classList.add('hidden');el('selection').classList.remove('hidden');el('boss').classList.remove('defeated','hurting','casting');el('ally').classList.remove('hurting','attacking');pickBoss(Math.floor(Math.random()*bosses.length));el('start-battle').focus()}
async function startBattle(){if(dailyBridge){if(dailyStarted)return;el('start-battle').disabled=true;if(!await dailyBridge.claim()){el('start-battle').textContent='今日の挑戦は終了しました';return}dailyStarted=true;} index=0;bossHp=100;allyHp=100;hints=2;el('selection').classList.add('hidden');setVolume(el('music-volume').value);el('bgm').currentTime=0;playMusic();render()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMusic()});
el('bgm').addEventListener('error',()=>{el('music-status').textContent='BGMを読み込めませんでした';stopMusic()});


window.bossBattleIsActive=()=>['question','checking','correct','damaged'].includes(phase);
