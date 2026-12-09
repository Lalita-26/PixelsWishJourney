import { useEffect, useRef } from 'react';
import { picture } from './roomArt.js';

function Opening({ onChoice }) {
  const callback = useRef(onChoice);
  useEffect(() => { callback.current = onChoice; });
  useEffect(() => {
    const timer = setTimeout(() => callback.current('chest','opened'), 1450);
    return () => clearTimeout(timer);
  }, []);
  return <div className="pgt-rpg-dialogue pgt-rpg-dialogue--object" role="status">
    <style>{`
      @keyframes pgtLift {to{transform:translateY(-26px) rotate(-8deg)}}
      .pgt-opening {margin:46px auto 12px;width:100px;height:46px;background:#286447;border:5px ridge #deb568;box-shadow:0 -14px 25px #afff99;position:relative}
      .pgt-opening::before {content:'';position:absolute;inset:-24px -5px auto;height:18px;background:#49956b;border:5px ridge #deb568;border-radius:9px 9px 0 0;animation:pgtLift 1.2s ease-out forwards}
    `}</style>
    <div className="pgt-opening" aria-label="กล่องค่อย ๆ เปิด"/>
  </div>;
}

import { PORTRAITS } from './characterArt.js';
import { ITEMS } from './chapters.js';
import { ITEM_ICONS } from './itemIcons.js';

export default function DialoguePanel({ dialogue, name, onClose, onChoice }) {
  if (dialogue.opening) return <Opening onChoice={onChoice}/>;
  const hasPortrait=!!dialogue.speaker;
  const speaker=dialogue.speaker || name;
  const portrait=PORTRAITS[dialogue.portrait] || PORTRAITS.pixels;
  return (
    <section className={`pgt-rpg-dialogue ${hasPortrait ? "pgt-rpg-dialogue--npc" : "pgt-rpg-dialogue--object"}`} role="dialog" aria-label={dialogue.title}>
      {hasPortrait&&<div className="pgt-rpg-portrait">
        <span className="pgt-rpg-speaker">{speaker}</span>
        <img src={portrait} alt={speaker} />
      </div>}
      <div className="pgt-rpg-message">
        <h2>{dialogue.title}</h2>
        <p>{dialogue.bellMark && <img width="32" src={ITEM_ICONS.bell} alt="รูปกระดิ่ง"/>}{dialogue.text}</p>
        {dialogue.pictures?.map(index => (
          <canvas key={index} width="48" height="43" aria-label={['ฟ้าสีคราม','เนินสีเขียว','แสงสีชมพู'][index]}
            style={{width:'24%',maxWidth:88,height:'auto',display:'inline-block',marginRight:6,imageRendering:'pixelated'}}
            ref={node => { if (node) picture(node.getContext('2d'),0,0,48,43,index); }}/>
        ))}
        {dialogue.acquired?.length > 0 && (
          <div className="pgt-rewards" aria-label="ได้รับไอเท็ม">
            {dialogue.acquired.map(id => (
              <div className="pgt-reward" key={id}>
                <img src={ITEM_ICONS[id]} alt="" />
                <span><small>ได้รับไอเท็ม</small><strong>{ITEMS[id]}</strong></span>
              </div>
            ))}
          </div>
        )}
        <div className="pgt-rpg-actions">
          {dialogue.choices?.map(choice => (
            <button key={choice} onClick={() => onChoice(dialogue.puzzle, choice)}>{choice}</button>
          ))}
          {!dialogue.choices?.length && (
            <button className="pgt-rpg-next" onClick={onClose}>ต่อไป <span aria-hidden="true">▸</span></button>
          )}
        </div>
      </div>
    </section>
  );
}
