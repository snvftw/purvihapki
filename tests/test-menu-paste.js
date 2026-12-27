// Тест: „От меню или етикет“ – продуктите се разпознават от поставен текст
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
const eq=(t,ids,msg)=>{const r=foodParse(t);if(r.ps.join()!==ids.join())fail((msg||t)+' → '+r.ps.join());return r};
// 1) форми на думите: множествено число, прилагателни, член
eq('Пюре от тиквички, картофи и пилешко месо',['zucchini','potato','chicken']);
eq('Крем супа от тиква с моркови',['pumpkin','carrot']);
eq('Телешко варено с картофено пюре',['beef','potato']);
eq('праскови и кайсии',['peach','apricot']);
eq('Ябълково-крушово пюре',['apple','pear']);
eq('Спаначено пюре с грах и праз',['spinach','peas','leek']);
eq('Зелето и динята',['cabbage','watermelon']);
// 2) по-дългото име печели: тиквички ≠ тиква, тиквено семе ≠ тиква, кисело мляко ≠ мляко
eq('Тиквено семе и фъстъчено масло',['pumpkinseed','peanut']);
eq('Кисело мляко с оризова каша',['yogurt','rice_cereal']);
eq('Сладки картофи с червена леща и зехтин',['sweetpotato','lentil_red','oliveoil']);
eq('Риба тон с броколи',['tuna','broccoli']);
eq('Бяла риба (хек) на пара със спанак',['fish_white','spinach']);
// 3) без грешни попадения: „зелена салата“ не е зеле, „просто“ не е просо, „празни“ не е праз
let r=eq('Зелена салата, хляб',['bread']);if(!r.miss.includes('зелена салата'))fail('miss салата');
eq('просто празни купички',[]);
// 4) обща дума с няколко продукта → питаме
r=foodParse('Риба с картофи');if(r.ps.join()!=='potato'||!r.amb.length||!r.amb[0].ids.includes('salmon'))fail('amb риба');
r=foodParse('Лещена супа');if(!r.amb.length||r.amb[0].ids.join()!=='lentil_red,lentil_green,yellowlentil')fail('amb леща');
r=foodParse('Червена леща и леща');if(r.amb.length)fail('amb dropped when a lentil is already found');
// 5) етикет: хранителната таблица не се чете, сол/захар/мед → предупреждение
r=foodParse('Съставки: ябълки (60%), банани (30%), вода. Хранителна стойност на 100 г: мазнини 0,1 г, от които захари 11 г, сол 0,01 г');
if(r.ps.join()!=='apple,banana'||r.warn.length||r.name)fail('label '+JSON.stringify(r));
r=foodParse('Бисквити: брашно, захар, сол, мед');if(r.warn.join()!=='сол,захар'||!r.honey)fail('warn '+JSON.stringify(r));
// 5б) истинско ястие от сайта на детска кухня: линк, номер, грамове и калории в името, съкращения
r=foodParse('[1. ПАСИРАНО ПИЛЕШКА СУПА БЯЛА 200 гр./85.09 кал.](https://detska-kuhnia.com/produkt/%d0%bf)\\nпиле, моркови, ориз, краве масло, лук, магданоз, пш. брашно');
if(r.ps.join()!=='chicken,carrot,rice,butter,onion,parsley,wheat'||r.miss.length||r.name!=='Пасирано пилешка супа бяла'||r.tex!=='smooth')fail('kitchen '+JSON.stringify(r));
eq('кис. мляко, тел. кайма, праз лук, кокосово масло',['yogurt','beef','leek','coconut']);
eq('пшеничен грис, пш. фиде, царевичен грис',['semolina','pasta','polenta']);
eq('оризово брашно, ръжено брашно, брашно от елда',['rice','rye','buckwheat']);
eq('киноа, селъри, девисил, паприкаш',['quinoa','celerystalk','lovage','redpepper']);
r=foodParse('НЕПАСИРАНО ЯХНИЯ С ПИЛЕ 250 гр./155.5 кал.');if(r.tex!=='lumpy'||r.name!=='Непасирано яхния с пиле')fail('lumpy '+JSON.stringify(r));
r=foodParse('ц. нишесте, олио, конфитюр от шипки');if(r.ps.join()!=='rosehip'||r.miss.length||r.warn.join()!=='захар')fail('skip '+JSON.stringify(r));
if(!ALLERGENS.find(a=>a[0]==='gluten')[2].includes('wheat'))fail('wheat in gluten');
// 6) свой продукт също се разпознава
S.prod.custom=[{id:'c_bisk',n:'Бебешки бисквити',c:'grain',a:6}];buildProducts();
eq('Кисело мляко с бебешки бисквити',['yogurt','c_bisk']);

// 7) във формата: бутон → поставяне → разпознаване → добавяне като пюре
S.prod.st={potato:{s:'ok'},zucchini:{s:'ok'}};S.days={};bump();
mealSheet(T,null,[],'lunch');let B=els['sheet-body'].innerHTML;
if(!B.includes('data-act="m-paste"')||B.includes('id="m-paste"'))fail('paste button');
draft._paste=true;renderMealSheet();B=els['sheet-body'].innerHTML;
if(!B.includes('id="m-paste"')||!B.includes('Сканиране на текст'))fail('paste panel');
draft._ptext='Пюре от тиквички, картофи и пилешко месо';pasteParse();renderMealSheet();B=els['sheet-body'].innerHTML;
if(!B.includes('data-act="m-ptog"')||!B.includes('Добави като пюре (3 продукта)'))fail('found chips');
if(!B.includes('t-new">нов</span>'))fail('new tag on chicken');
draft._found.on=draft._found.on.filter(p=>p!=='potato');if(pasteAdd()!==2)fail('add count');
const it=draft.items[0];if(!it||it.ps.join()!=='zucchini,chicken'||it.n!=='Пюре от тиквички, картофи и пилешко месо')fail('dish '+JSON.stringify(it));
if(draft._paste||draft._found)fail('panel closed');
// един продукт → самостоятелно
draft._paste=true;draft._ptext='Банан';pasteParse();pasteAdd();if(!draft.items.some(x=>x.p==='banana'))fail('single item');
saveMeal();const m=S.days[T]&&S.days[T].meals[0];if(!m||m.items.length!==2)fail('saved');
closeSheet();
console.log(process.exitCode?'SOME FAILED':'MENU PASTE OK');
})();`);
