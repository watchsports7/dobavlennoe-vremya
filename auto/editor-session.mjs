import {randomBytes} from 'node:crypto';
export function createSessions({now=Date.now,ttl=8*3600000}={}){
 const sessions=new Map();
 function cookieToken(cookie=''){return cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith('f90_admin='))?.slice(10);}
 return {
  clear(){sessions.clear();},
  issue(){for(const [key,until] of sessions)if(until<=now())sessions.delete(key);const token=randomBytes(32).toString('hex');sessions.set(token,now()+ttl);return 'f90_admin='+token+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+Math.floor(ttl/1000);},
  valid(cookie){const token=cookieToken(cookie);return !!token&&(sessions.get(token)||0)>now();},
  revoke(cookie){sessions.delete(cookieToken(cookie));return 'f90_admin=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0';}
 };
}
