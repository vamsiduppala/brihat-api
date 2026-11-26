import { searchBook } from '../packages/book/index.js';
const args=process.argv.slice(2);
const includeText=args.includes('--text');
const at=args.indexOf('--topic');
const topic=at>=0?args[at+1]:null;
if(at>=0) args.splice(at,2);
const query=args.filter(a=>a!=='--text').join(' ');
console.log(JSON.stringify(searchBook({query,topic,includeText}),null,2));
