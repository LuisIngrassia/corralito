import { G } from '../utils/globals.js';

export function Pill({ active, onClick, color, children }) {
  const bg = active ? (color || G.text) : "#fff";
  const cl = active ? "#fff" : G.muted;
  const br = active ? (color || G.text) : G.border;
  return (
    <button onClick={onClick} style={{ fontSize:12, padding:"5px 13px", borderRadius:20, cursor:"pointer", background:bg, color:cl, border:`1px solid ${br}`, fontFamily:"inherit", transition:"all .15s" }}>
      {children}
    </button>
  );
}
