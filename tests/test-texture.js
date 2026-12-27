// Тест на текстурите по месеци: етап според възрастта, напомняне на „Днес“ с „Разбрах“, изоставане по храненията, статия, подсказка във формата
const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');
const src=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>')).replace(/\ninit\(\);\s*$/,'\nMODE="local";');
const els={};
function el(id){return els[id]||(els[id]={id,innerHTML:'',textContent:'',hidden:id==='sheet',value:'',checked:false,scrollTop:0,dataset:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},querySelector(){return el('x')},querySelectorAll(){return []},focus(){},setSelectionRange(){}})}
global.window=global;global.localStorage={getItem(){return null},setItem(){}};
global.document={documentElement:{style:{setProperty(){}}},querySelector:s=>el(s.replace('#','')),querySelectorAll:()=>[],getElementById:id=>els[id]||null,addEventListener(){},body:{classList:{add(){},remove(){},toggle(){}}}};
global.scrollTo=()=>{};global.setInterval=()=>0;global.addEventListener=()=>{};
const fail=m=>{console.log('FAIL',m);process.exitCode=1};
eval(src+`
;(function(){
const T=today();
// рождена дата за бебе на m месеца и 10 дни спрямо днес
const bornAt=m=>{const b=parseD(T);b.setMonth(b.getMonth()-m);b.setDate(b.getDate()-10);return ymd(b)};
const at=m=>{S.profile.birth=bornAt(m);delete S.profile.texAck;S.profile.style='puree';bump()};
S.prod.st={};S.days={};
// 1) етапът според възрастта
const want={5:null,6:'t6',7:'t7',8:'t8',9:'t9',11:'t9',12:'t12',20:'t12'};
for(const m in want){at(+m);const k=(texStage()||{}).k||null;if(k!==want[m])fail('stage at '+m+': '+k)}
at(8);S.profile.style='pieces';if(texStage().k!=='t6')fail('pieces skips 7–8 m stages');S.profile.style='puree';
// 2) напомнянето на „Днес“ и „Разбрах“
at(8);let A=alertsHtml();
if(!A.includes('data-act="tex-ack" data-v="t8"')||!A.includes('Текстура от 8 месеца'))fail('stage alert');
if(!A.includes('data-act="art" data-v="texture"'))fail('stage alert article link');
if(!texDue()||!learnHtml().includes('data-v="texture"'))fail('learn card texture');
S.profile.texAck='t8';A=alertsHtml();if(A.includes('tex-ack'))fail('alert after ack');
at(9);S.profile.texAck='t8';if(!alertsHtml().includes('data-v="t9"'))fail('next stage after ack of previous');
at(5);if(alertsHtml().includes('tex-ack'))fail('no stage before 6 m');
// 3) изоставане: на 9 месеца 2 седмици само гладко пюре
at(9);S.profile.texAck='t9';
for(let i=0;i<6;i++){S.days[addDays(T,-i)]={meals:[{id:'m'+i,slot:'lunch',time:'12:00',items:[{p:'carrot',g:40}],react:[],tex:'smooth'}],stools:[]}}
bump();A=alertsHtml();
if(!A.includes('<b>Текстура:</b>')||!A.includes('8–10 месеца')||A.includes('tex-ack'))fail('lag alert');
S.days[T].meals[0].tex='lumpy';bump();if(alertsHtml().includes('<b>Текстура:</b>'))fail('lag alert gone with lumps');
S.days={};bump();
// 4) статията
const a=ARTICLES.find(x=>x.k==='texture');
if(!a||a.src.length<3||!a.body.includes('8–10 месеца'))fail('texture article');
if(/удар|натисн|Хаймлих/i.test(a.body))fail('no first-aid technique in texture article');
// 5) подсказка в разгънатата форма за хранене
at(8);mealSheet(T);draft._when=true;renderMealSheet();
if(!els['sheet-body'].innerHTML.includes('За възрастта: с бучки, на парченца'))fail('meal form hint');
closeSheet();draft=null;
for(const t of ['home','products','combos','calendar','more']){UI.tab=t;render()}
console.log(process.exitCode?'SOME FAILED':'TEXTURE OK');
})();`);
