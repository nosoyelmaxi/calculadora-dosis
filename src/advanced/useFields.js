import {useState} from 'react';
export function useFields(initial){
 const [fields,setFields]=useState(initial);
 const change=(key,value)=>setFields(prev=>({...prev,[key]:value}));
 const patch=values=>setFields(prev=>({...prev,...values}));
 return [fields,change,patch];
}
