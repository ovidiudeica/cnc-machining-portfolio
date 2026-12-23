export function topicAnchor(index){if(!Number.isSafeInteger(index)||index<0)throw Error('Invalid topic index');return 'theory-topic-'+index;}
export function isTopicAnchor(hash){return /^#theory-topic-(0|[1-9][0-9]*)$/.test(hash);}
