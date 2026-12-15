import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
export function openDB(file=':memory:'){
 const db=new DatabaseSync(file)
 if(!db.prepare("SELECT name FROM sqlite_master WHERE name='trio_rooms'").get())db.exec(readFileSync(new URL('../drizzle/0000_overrated_shaman.sql',import.meta.url),'utf8'))
 return {prepare(sql){
  const stmt=db.prepare(sql)
  return {bind(...p){return {async first(){return stmt.get(...p)},async run(){return {success:true,meta:stmt.run(...p)}}}}}
 }}
}
