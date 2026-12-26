import catalog from './catalog.mjs';
import {indexCurriculum,trainingContext,trainingHref} from './curriculum.mjs';
const index=indexCurriculum(catalog);
export function trainingTrail(params,lang){
 const trail=[{label:lang==='ro'?'Acasă':'Home',href:'?view=home&lang='+lang},{label:lang==='ro'?'Formare CNC':'CNC Training',href:trainingHref(lang)}];
 const c=trainingContext(index,params);if(c.invalid)return trail;
 const {stage,module,lesson}=c;
 if(stage)trail.push({label:stage.title[lang],href:trainingHref(lang,stage.id)});
 if(module)trail.push({label:module.title[lang],href:trainingHref(lang,stage.id,module.id)});
 if(lesson)trail.push({label:lesson.title[lang],href:trainingHref(lang,stage.id,module.id,lesson.id)});
 return trail;
}
export function lessonNavigation(params,lang){
 const c=trainingContext(index,params);if(c.invalid||!c.lesson)return null;
 const {stage,module,lesson}=c;const n=module.lessons.findIndex(l=>l.id===lesson.id);
 const link=l=>l?{label:l.title[lang],href:trainingHref(lang,stage.id,module.id,l.id)}:null;
 return {position:n+1,total:module.lessons.length,previous:link(module.lessons[n-1]),next:link(module.lessons[n+1]),parent:trainingHref(lang,stage.id,module.id)};
}
