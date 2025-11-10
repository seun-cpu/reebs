import React, { useState } from 'react';

export default function MenuUploader({ onSave }) {
  const [text, setText] = useState('');

  // Accept CSV-like lines: name,price per line
  function parseLines() {
    const lines = text.split('\n').map(l=>l.trim()).filter(Boolean);
    const items = lines.map(l=>{
      const parts = l.split(',');
      return { name: parts[0].trim(), price: Number((parts[1]||'0').trim()||0) };
    });
    return items;
  }

  return (
    <div>
      <label className="block text-sm mb-1">Paste menu (one per line: name,price)</label>
      <textarea className="w-full px-3 py-2 rounded text-emerald-950" rows={6} value={text} onChange={e=>setText(e.target.value)} />
      <div className="mt-2 flex gap-2">
        <button className="bg-emerald-200 text-emerald-900 px-3 py-1 rounded" onClick={()=>onSave(parseLines())}>Upload Menu</button>
        <button className="px-3 py-1 rounded border" onClick={()=>{
          setText('Margherita Pizza,12\nHouse Burger,15\nCaesar Salad,9');
        }}>Insert sample</button>
      </div>
    </div>
  );
}
