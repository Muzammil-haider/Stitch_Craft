"use client";
import { useSyncExternalStore } from "react";
const KEY="stitchcraft-favorites";
const eventName="favorites-change";
let lastRaw="";
let cached:string[]=[];
const serverSnapshot:string[]=[];
function getSnapshot(){let raw="[]";try{raw=localStorage.getItem(KEY)||"[]"}catch{}if(raw!==lastRaw){lastRaw=raw;try{cached=JSON.parse(raw) as string[]}catch{cached=[]}}return cached}
function subscribe(listener:()=>void){window.addEventListener(eventName,listener);window.addEventListener("storage",listener);return()=>{window.removeEventListener(eventName,listener);window.removeEventListener("storage",listener)}}
export function useFavoriteIds(){return useSyncExternalStore(subscribe,getSnapshot,()=>serverSnapshot)}
export function toggleFavoriteId(id:string){const current=getSnapshot();const next=current.includes(id)?current.filter(item=>item!==id):[...current,id];localStorage.setItem(KEY,JSON.stringify(next));window.dispatchEvent(new Event(eventName));}
