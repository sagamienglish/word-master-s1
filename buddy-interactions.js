/* Buddy reactions are visual only. */
const buddyReactions = new WeakMap();
let buddyRecentLearning = null;
const buddyDailyLines = {
 'blue-dragon':['草むらの向こう、見に行こうか。','次の冒険も、一緒に行こう。'],
 'amber-fox':['あの草むら、何か光った！','新しい単語、見つけに行こう！'],
 'echo-rabbit':['きみの声、聞くのが好き。','今日はどんな音に出会うかな？'],
 'ice-penguin':['ちょっとひと息、深呼吸。','一歩ずつ、進んでいこう。'],
 'luna-owl':['覚えた言葉が、道しるべになるよ。','気になる単語を、一つ見つけよう。'],
 'rune-wolf':['次の一歩も、そばにいる。','準備できたら、出発しよう。'],
 'volt-tiger':['よし、ひと勝負いこう！','今日もいい調子でいこう！'],
 'sky-eagle':['今日はどこまで飛ぼうか。','遠くに、新しい出会いがありそう。'],
 'emerald-dragon':['森の向こうも、見てみたいな。','きみのペースで進もう。'],
 'flare-phoenix':['次の挑戦、楽しみだね！','もう一度なら、きっと進める。'],
 'snow-turtle':['急がなくても、前に進めるよ。','ゆっくり、しっかり覚えよう。'],
 'bloom-deer':['草原に、小さな花が咲いたよ。','覚えた言葉が、また一つ増えるね。'],
 'spark-cat':['あ、面白そうな単語！','ちょっとだけ、挑戦してみる？'],
 'moon-bat':['今日はどんな発見があるかな。','静かな時間も、好きなんだ。'],
 'crystal-whale':['ひと呼吸して、次へ行こう。','言葉の海は、まだまだ広いね。'],
 'sand-griffin':['新しい道を、探してみよう。','次の冒険に、出かける？'],
 'gear-ferret':['準備よし。いつでもいけるよ！','気になるところ、確かめてみよう。'],
 'coral-axolotl':['会えてうれしいな。','今日は何を見つけよう？'],
 'star-fox':['まだ知らない相棒、いるかな？','あっちの草むらも気になる！'],
 'cloud-horse':['風が気持ちいいね。','きみのペースで、どこまでも。'],
 'sun-bear':['胸がぽかぽかしてきたよ。','今日も、いい一日にしよう！'],
 'mist-rhino':['霧の向こうに、道が見えてきたよ。','足元に気をつけて。一緒に行こう。'],
 'shadow-hedgehog':['きみの影と、ぼくの影。並んでるね。','静かに行けば、新しい発見があるかも。'],
 'quake-bison':['しっかり踏みしめて、次の一歩だ。','準備はできてるよ。さあ、進もう！'],
 'gravity-ram':['肩の力を抜くと、足取りも軽くなるよ。','ひと息ついたら、また進もう。'],
 'tide-shark':['いい波が来た。ついておいで！','流れに乗って、次までひと泳ぎ。'],
 'ink-kraken':['墨で何を描こうかな。','知らない言葉で、海図を広げよう。'],
 'clock-mantis':['いいタイミング。きみを待ってたよ。','あわてず、次の一手を考えよう。'],
 'venom-gator':['水辺で待ってたよ。行こうか。','じっと待つのも、得意なんだ。'],
 'sigil-cobra':['この模様、どこまでつながると思う？','きみとなら、次の謎も解けそうだ。']
};
function noteBuddyLearning(amount){buddyRecentLearning={amount,time:Date.now()};}
function getBuddyLines(state,id,inCollection){
 const growth=companionGrowth(state.owned[id].xp);
 const nearLevelUp=growth.remaining>0 && growth.remaining<=30
  ? [`あと${growth.remaining} EXPで、レベルアップ！`] : [];
 const personal=buddyDailyLines[id]||buddyDailyLines['blue-dragon'];
 if(inCollection)return [...personal,...nearLevelUp];
 const reward=state.ticketReward,lines=[];
 if(buddyRecentLearning && Date.now()-buddyRecentLearning.time<300000)lines.push(`さっきの学習で、${buddyRecentLearning.amount} EXP増えたね！`);
 if(Object.keys(state.owned).length<companionCatalog.length){
  if(reward.lastEarned===companionTicketDate())lines.push('今日のチケット、手に入れたね！');
  else {const remaining=Math.max(0,companionTicketCost()-reward.progress);if(remaining>0 && remaining<=20)lines.push(`あと${remaining} EXPで、チケットが手に入るよ。`);}
 }
 lines.push(...nearLevelUp);
 const catWords=wordData.filter(w=>w.cat===currentCategory);
 if(catWords.some(w=>wordStatus[w.en]==='x'))lines.push('前に迷った単語、一緒に見直そう。');
 if(!buddyRecentLearning)lines.push('今日は、どの単語からいく？');
 return [...lines,...personal];
}
function handleMascotTap(event){
 playBuddyReaction(document.getElementById('mascot-container'),document.getElementById('mascot-bubble'),event);
}
function handleCompanionDetailTap(event,id){
 playBuddyReaction(event.currentTarget.parentElement,document.getElementById('companion-detail-bubble'),event,id);
}
function playBuddyReaction(host,bubble,event,id){
 const state=getCompanionState(),companionId=id??state.active,now=Date.now();
 if(!host||!bubble||!state.owned[companionId])return;
 let reaction=buddyReactions.get(host);
 if(!reaction){
  reaction={lastTap:-Infinity,index:0,message:'',timer:null};
  buddyReactions.set(host,reaction);
 }
 if(now-reaction.lastTap<800)return;
 reaction.lastTap=now;
 if(event)showBuddyTouch(event,host);
 const art=host.querySelector('.companion-art');
 const animations=['buddy-hello','buddy-sway','buddy-proud'];
 if(art){
  art.classList.remove(...animations);
  void art.offsetWidth;
  art.classList.add(animations[reaction.index%animations.length]);
 }
 const lines=getBuddyLines(state,companionId,id!==undefined);
 const lineIndex=reaction.index%lines.length;
 reaction.message=lines[lineIndex]===reaction.message?lines[(lineIndex+1)%lines.length]:lines[lineIndex];
 reaction.index++;
 clearTimeout(reaction.timer);
 bubble.textContent=reaction.message;
 bubble.classList.remove('hidden');
 reaction.timer=setTimeout(()=>{
  bubble.classList.add('hidden');
  bubble.textContent='';
 },3800);
}

function showBuddyTouch(event,host){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const rect=host.getBoundingClientRect();
 const x=event.detail===0?rect.width/2:Math.max(0,Math.min(rect.width,event.clientX-rect.left));
 const y=event.detail===0?rect.height/2:Math.max(0,Math.min(rect.height,event.clientY-rect.top));
 host.querySelectorAll('.buddy-touch').forEach(node=>node.remove());
 const effect=document.createElement('span');effect.className='buddy-touch';effect.setAttribute('aria-hidden','true');effect.style.left=x+'px';effect.style.top=y+'px';
 effect.innerHTML='<i class="buddy-touch-ring"></i>'+[[-18,-24],[20,-16],[-6,-35],[25,5]].map(([dx,dy],i)=>'<i class="buddy-touch-spark" style="--dx:'+dx+'px;--dy:'+dy+'px;--delay:'+i*25+'ms">✦</i>').join('');
 host.appendChild(effect);setTimeout(()=>effect.remove(),650);
}
