export function topicAnchor(index){if(!Number.isSafeInteger(index)||index<0)throw Error('Invalid topic index');return 'theory-topic-'+index;}
export function isTopicAnchor(hash){return /^#theory-topic-(?:0|[1-9][0-9]{0,2}|[a-z][a-z0-9-]{0,100})$/.test(hash);}

// Explicit metadata, independent of array position.
export function stableTopic(section,lessonId){
 const id=section?.id,alias=section?.legacyAnchor;
 if(typeof id!=='string'||!id.startsWith('theory-topic-'+lessonId+'-')||!/^theory-topic-[a-z0-9-]{1,100}$/.test(id)||typeof alias!=='string'||!/^theory-topic-(0|[1-9][0-9]{0,2})$/.test(alias))throw Error('Invalid topic identity');
 return {id,alias};
}
