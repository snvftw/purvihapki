// Тест на формата за хранене: „Моите пюрета“ и въведените продукти са скрити до цъкване, въведените – в азбучен ред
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
S.prod.st={apple:{s:'ok'},pear:{s:'ok'},banana:{s:'ok'},pumpkin:{s:'trial',d0:T}};S.prod.recipes=[{id:'r_1',n:'Ябълка и круша',ps:['apple','pear']}];S.days={};bump();
// 1) при отваряне: пюретата и въведените са скрити, продуктът в изпитване се вижда
mealSheet(T,null,[],'lunch');let B=els['sheet-body'].innerHTML,K=els['m-pick'].innerHTML;
if(!B.includes('data-act="m-showr"')||B.includes('data-act="m-recipe"'))fail('recipes collapsed');
if(!K.includes('data-act="m-showi"')||K.includes('data-p="apple"'))fail('introduced collapsed');
if(!K.includes('data-p="pumpkin"'))fail('trial visible');
// 2) „Въведени продукти“ – в азбучен ред
draft._showI=true;renderPick();K=els['m-pick'].innerHTML;
const order=[...K.matchAll(/data-p="([a-z_]+)"/g)].map(m=>m[1]).filter(x=>x!=='pumpkin');
if(order.join()!=='banana,pear,apple')fail('alphabetical: '+order.join());
if(!K.includes('aria-expanded="true"'))fail('expanded state');
// добавеният продукт изчезва от списъка, а списъкът остава отворен
draft.items.push({p:'pear',g:''});renderMealSheet();K=els['m-pick'].innerHTML;
if(K.includes('data-p="pear"')||!K.includes('data-p="banana"'))fail('open list after add');
// 3) „Моите пюрета“ се отваря с цъкване
draft._showR=true;renderMealSheet();if(!els['sheet-body'].innerHTML.includes('data-act="m-recipe"'))fail('recipes open');
// 4) търсенето показва резултатите направо, без падащия списък
draft._q='бана';renderPick();K=els['m-pick'].innerHTML;
if(!K.includes('data-p="banana"')||K.includes('m-showi'))fail('search results');
draft._q='zzz';renderPick();if(!els['m-pick'].innerHTML.includes('Няма такъв продукт'))fail('search empty');
closeSheet();
// 5) без въведени продукти – подсказка
S.prod.st={};bump();mealSheet(T,null,[],'lunch');if(!els['m-pick'].innerHTML.includes('Още няма въведени продукти'))fail('empty hint');closeSheet();
console.log(process.exitCode?'SOME FAILED':'MEAL FORM OK');
})();`);
