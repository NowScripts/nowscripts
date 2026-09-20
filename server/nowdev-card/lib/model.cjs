const EMPTY = Object.freeze({points:null,keys:null,level:null,remainingPoints:null,remainingKeys:null,nextLevel:null,mainline:null,micro:null,accreditation:null,suite:null,badges:null,inprogress:null,completed:null,achievements:null});
const SAMPLE = Object.freeze({...EMPTY,points:14208,keys:2,level:'Challenger - Level 3',remainingPoints:15792,remainingKeys:0,nextLevel:'Champion - Level 1',mainline:2,micro:1,accreditation:0,suite:0,badges:9,inprogress:1,completed:6,achievements:12});
const numberText = value => value == null ? '—' : new Intl.NumberFormat('en-US').format(value);
const levelText = value => value ? value.replace(/\s+-\s+/g,' · ') : 'Level not included';
const MAX_BYTES = 5 * 1024 * 1024;
const countFields = {mainline:'mainline',micro:'micro',accreditation:'accreditation',suite:'suite',badge:'badges',inprogress:'inprogress',completed:'completed',achievementSectionCount:'achievements'};
const own = (object,key) => Object.prototype.hasOwnProperty.call(object,key);
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
function numeric(value,field){
  if(value == null || value === '') return null;
  if(typeof value !== 'number' && typeof value !== 'string') throw new Error(`The ${field} value must be a number.`);
  const raw = typeof value === 'string' ? value.trim().replaceAll(',','') : value;
  if(raw === '' || (typeof raw === 'string' && !/^\d+(?:\.0+)?$/.test(raw))) throw new Error(`The ${field} value must be a whole number.`);
  const number = Number(raw);
  if(!Number.isSafeInteger(number) || number < 0 || number > 1_000_000_000) throw new Error(`The ${field} value is outside the supported range.`);
  return number;
}
function label(value,field){
  if(value == null || value === '') return null;
  if(typeof value !== 'string' || value.length > 100) throw new Error(`The ${field} label is invalid.`);
  return value.trim();
}
function parseDashboardResponses(texts){
  if(!Array.isArray(texts) || texts.length === 0 || texts.length > 10) throw new Error('Choose between 1 and 10 JSON response files.');
  const data = {...EMPTY}; let fields = 0; let nodes = 0;
  function numberField(object,from,to){if(own(object,from)){const value=numeric(object[from],from);data[to]=value;if(value !== null)fields++;}}
  function textField(object,from,to){if(own(object,from)){const value=label(object[from],from);data[to]=value;if(value)fields++;}}
  function walk(value,depth=0){
    if(++nodes > 50000 || depth > 35) throw new Error('This response is too complex. Import just the dashboard response.');
    if(value === null || typeof value !== 'object') return;
    if(Array.isArray(value)){for(const item of value)walk(item,depth+1);return;}
    if(isObject(value.learnerDashboardCounts)) for(const [from,to] of Object.entries(countFields))numberField(value.learnerDashboardCounts,from,to);
    if(isObject(value.gamificationSummary)){numberField(value.gamificationSummary,'points','points');numberField(value.gamificationSummary,'keys','keys');textField(value.gamificationSummary,'level','level');}
    if(isObject(value.gamificationLevelUp)){numberField(value.gamificationLevelUp,'points','remainingPoints');numberField(value.gamificationLevelUp,'keys','remainingKeys');textField(value.gamificationLevelUp,'nextLevel','nextLevel');}
    for(const [key,item] of Object.entries(value)){
      if(['headers','session','notifications','learnerDashboardCounts','gamificationSummary','gamificationLevelUp','__proto__','constructor','prototype'].includes(key))continue;
      if(key === 'body' && typeof item === 'string'){
        let inner;try{inner=JSON.parse(item);}catch{continue;}walk(inner,depth+1);
      }else if(item && typeof item === 'object')walk(item,depth+1);
    }
  }
  for(const [index,text] of texts.entries()){
    if(typeof text !== 'string' || !text.trim())throw new Error('Paste a JSON response first.');
    if(new TextEncoder().encode(text).length > MAX_BYTES)throw new Error('Each response must be smaller than 5 MB.');
    let parsed;try{parsed=JSON.parse(text.replace(/^\uFEFF/,''));}catch{throw new Error(`Response ${index+1} is not valid JSON. Copy the Response tab contents, without extra text or JavaScript.`);}
    if(!parsed || typeof parsed !== 'object')throw new Error('Import a JSON object containing dashboard data.');
    walk(parsed);
  }
  if(fields === 0) throw new Error('No dashboard totals or points summary found. Use a response containing learnerDashboardCounts or gamificationSummary. Individual badge lists and request payloads are not enough.');
  return data;
}

exports.EMPTY = EMPTY;
exports.parseDashboardResponses = parseDashboardResponses;
