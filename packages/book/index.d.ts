export interface Passage {
  id:string; chapter:number|null; chapterTitle:string; title:string;
  source:{file:string;startLine:number;endLine:number;byteStart:number;byteEnd:number;sha256:string};
  chapterFile:string;passageFile:string;topics:string[];
  contains:{sanskrit:boolean;table:boolean;commentary:boolean};heading:string;context:string[];previous:string|null;next:string|null;text:string;
}
export interface Topic {id:string;passageIds:string[];file:string;aliases:string[]}
export interface Chapter {start:number;chapter:number|null;title:string;key:string;startLine:number;endLine:number;file:string;passageIds:string[]}
export interface Catalog {schemaVersion:number;source:{file:string;bytes:number;lines:number;sha256:string};chapterCount:number;sectionCount:number;passageCount:number;topicCount:number;classification:string;chapters:Chapter[];topics:Topic[]}
export interface SearchOptions {query?:string;topic?:string;chapter?:number;includeText?:boolean}
export interface SearchResult {query:string;topic:string|null;chapter:number|null;inferredTopics:string[];total:number;returned:number;truncated:false;sourceSha256:string;results:Array<Omit<Passage,'text'> & {score:number;text?:string}>}
export function bookLibrary():{catalog:Catalog;passages:Passage[];byId:Map<string,Passage>;haystacks:Map<string,string>};
export function getBookCatalog():Catalog;
export function getPassage(id:string):Passage|null;
export function getChapter(chapter:number):(Chapter&{passages:Passage[];text:string})|null;
export function searchBook(options?:SearchOptions):SearchResult;
export function sourceForChapters(chapters:number[]):Passage[];
