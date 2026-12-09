import { CHAPTERS, ITEMS } from './chapters.js';
import { NPCS, npcDialogue } from './npcs.js';
export const initialStory = () => ({ chapter:0, inventory:[], photos:[], stars:[], memoryStep:0, finished:false });
const memories = [
  ['เนินสีเขียว', 'วันนั้นเรายังไม่รู้จักชื่อกันเลย'],
  ['แสงสีชมพู', 'คราวนี้เธอจำชื่อเราได้แล้ว'],
  ['ฟ้าสีคราม', 'วันนี้เราเอาสองรูปเก่ามาถ่ายคู่กันอีกครั้ง'],
];
const stars = {
  star1: ['letter', 'วางจดหมาย', 'ตัวอักษรลอยขึ้นทีละตัว ดาวถ้อยคำสว่างแล้ว'],
  star2: ['bell', 'สั่นกระดิ่ง', 'กรุ๊งกริ๊ง… อ๋อ เสียงตอนเราเดินเข้าร้านนี่เอง'],
  star3: ['memory', 'เปิดสมุด', 'ภาพสามใบสะท้อนอยู่ในแสงดาว'],
};
const leave = 'ไว้ก่อน';
const shortcut = 'ใช้กุญแจเปิดทางไปห้องจดหมาย';

export function interact(story, id, answer) {
  const next = {...story, inventory:[...story.inventory], photos:[...story.photos], stars:[...story.stars]};
  const has = item => next.inventory.includes(item);
  const add = item => { if (!has(item)) next.inventory.push(item); };
  const say = (title,text,extra={}) => ({story:next,dialogue:{title,text,...extra}});
  const ask = (title,text,options,extra={}) =>
    say(title,text,{puzzle:id, choices:[...options,leave], ...extra});
  const chapter = CHAPTERS[story.chapter];
  const object = chapter.objects.find(o => o.id === id);
  if (!object) return null;
  if (answer === leave) return say('Pixels','เดี๋ยวค่อยกลับมาดูอีกทีนะ');
  if (id === 'npc') return {story:next,dialogue:npcDialogue(story,NPCS[story.chapter])};
  if (id === 'door') {
    const canUnlock = story.chapter === 0 && has('key');
    const rooms = CHAPTERS.map(room => room.title);
    const destination = canUnlock && answer === shortcut ? 1 : rooms.indexOf(answer);
    if (destination >= 0 && destination !== story.chapter) {
      next.chapter = destination;
      return say(rooms[destination],answer === shortcut ? 'กริ๊ก… หลังประตูมีกลิ่นกระดาษจาง ๆ' : 'ถึงแล้ว ลองสำรวจดูสิ');
    }
    const options = rooms.filter(title => title !== chapter.title);
    if (canUnlock) options[0] = shortcut;
    return ask('เลือกห้อง','อยากไปที่ไหนต่อดี',options);
  }
  if (story.chapter === 0) {
    if (id === 'table') {
      add('note');
      return say('เศษโน้ต','ลิ้นชักล่างยังเปิดได้ ห่วงทองเหลืองแคบไปหน่อยสำหรับนิ้วเรา');
    }
    if (id === 'tree') {
      add('ribbon');
      return say('ริบบิ้นสีแดง','ริบบิ้นเส้นนี้ทั้งบางทั้งเหนียวเลย');
    }
    if (id === 'cabinet') {
      if (has('key')) return say('ลิ้นชักล่าง','เก็บกุญแจแล้ว ลองใช้ที่ประตูด้านล่างดูสิ');
      if (!has('note')) return say('ตู้ไม้','มีห่วงเล็ก ๆ อยู่ตรงนี้ ลองดูโน้ตบนโต๊ะก่อน');
      if (answer === 'ร้อยริบบิ้นแล้วดึง') {
        if (!has('ribbon')) return say('ห่วงทองเหลือง','เหมือนจะเห็นริบบิ้นแถวต้นคริสต์มาสนะ');
        add('key');
        return say('กุญแจเก่า','ริบบิ้นลอดห่วงพอดี ดึงเบา ๆ ก็เจอกุญแจแล้ว!');
      }
      return ask('ลิ้นชักล่าง',answer ? 'นิ้วสอดไม่ผ่านเลย…' : 'ห่วงทองเหลืองเล็กกว่านิ้วก้อยอีก',['ลองใช้นิ้วดึง','ร้อยริบบิ้นแล้วดึง']);
    }
  }
  if (story.chapter === 1) {
    if (id === 'mailbox') {
      add('letter');
      return say('จดหมายถึง Pixels','จำเสียงกรุ๊งกริ๊งตอนเธอเดินเข้าร้านได้ไหม วันนั้นเรากำลังจะกลับพอดี ดีใจจังที่อยู่ต่ออีกนิด',{bellMark:true});
    }
    if (id === 'drawer' || id === 'desk') {
      if (!has('letter')) return say('โต๊ะเขียนจดหมาย','ลิ้นชักมีรูปสลัก ลองดูมุมจดหมายในตู้ไปรษณีย์สิ');
      if (has('bell')) return say('ลิ้นชัก','กระดิ่งอยู่ในกระเป๋าแล้ว');
      if (answer !== 'กระดิ่ง') return ask('ลิ้นชักสามช่อง',answer ? 'มีแต่กระดาษเปล่า ลองนึกถึงเสียงในจดหมายดู' : 'เปิดช่องที่มีรูปอะไรดี',['ดาว','ซองจดหมาย','กระดิ่ง']);
      add('bell');
      return say('กระดิ่งทอง','นี่คงเป็นกระดิ่งใบเดียวกับที่แขวนอยู่เหนือประตูร้าน');
    }
  }
  if (story.chapter === 2) {
    if (id.startsWith('photo')) {
      const index = Number(id.at(-1))-1;
      const [title,text] = memories[(index+2)%3];
      if (answer === 'พลิกภาพ') {
        if (!next.photos.includes(id)) next.photos.push(id);
        return ask(title,text,['ดูด้านหน้า']);
      }
      return ask(title,'มีลายมืออยู่ด้านหลังภาพ',['พลิกภาพ'],{pictures:[index]});
    }
    if (id === 'bookshelf') {
      if (has('memory')) return say('สมุดความทรงจำ',memories.map(m=>m[1]).join(' • '),{pictures:[1,2,0]});
      if (next.photos.length < 3) return say('สมุดความทรงจำ','พลิกอ่านหลังภาพให้ครบทั้งสามใบก่อนนะ');
      let prompt = 'เลือกภาพตามลำดับเวลา';
      if (answer !== undefined) {
        if (answer === memories[next.memoryStep][0]) next.memoryStep++;
        else {
          next.memoryStep = 0;
          prompt = 'ลองเริ่มใหม่จากวันที่ยังไม่รู้จักกัน';
        }
      }
      if (next.memoryStep === 3) {
        add('memory');
        return say('สมุดความทรงจำ','เรียงครบแล้ว กลับมาเปิดอ่านที่โต๊ะได้ทุกเมื่อ',{pictures:[1,2,0]});
      }
      return ask('ภาพที่ '+(next.memoryStep+1)+'/3',prompt,['ฟ้าสีคราม','เนินสีเขียว','แสงสีชมพู'],{pictures:[0,1,2]});
    }
  }
  if (story.chapter === 3) {
    if (stars[id]) {
      const [item,action,message] = stars[id];
      if (next.stars.includes(id)) return say(object.label,'ดาวดวงนี้สว่างแล้ว');
      if (answer !== action) return ask(object.label,answer ? 'ดาวยังนิ่งอยู่ ลองอีกวิธีดูไหม' : 'จะส่งความทรงจำแบบไหนให้ดาวดี',Object.values(stars).map(s=>s[1]));
      if (!has(item)) return say(object.label,'ยังขาด'+ITEMS[item]+' ลองไปที่ '+CHAPTERS[item === 'memory' ? 2 : 1].title);
      next.stars.push(id);
      return say(object.label,message+(next.stars.length === 3 ? ' มีแสงใต้กิ่งล่างสุดด้วย!' : ''),item === 'memory' ? {pictures:[1,2,0]} : {});
    }
    if (id === 'tree') {
      if (next.stars.length < 3) return say('ใต้ต้นไม้','ดาวสว่างแล้ว '+next.stars.length+'/3 ดวง');
      add('clover');
      return say('ใบโคลเวอร์','แสงดาวส่องให้เห็นโคลเวอร์ใต้กิ่งล่างสุด');
    }
  }
  if (story.chapter === 4 && id === 'chest') {
    const missing = Object.keys(ITEMS).filter(item=>!has(item));
    if (missing.length) return say('รอยเว้ารูปใบไม้','ยังขาด '+missing.map(item=>ITEMS[item]).join(' · '));
    if (answer === 'วางโคลเวอร์') return say('แสงจากกล่อง','',{opening:true,puzzle:id,choices:['opened']});
    if (!['opened','วางโคลเวอร์','read','finish'].includes(answer)) return ask('กล่องสีเขียว','รอยเว้านี้พอดีกับใบโคลเวอร์เลย',['วางโคลเวอร์']);
    if(answer==='finish') {next.finished=true;return say('The End','แม้ในวันที่เธอไม่รู้ว่าตัวเองมีความหมายกับใครมากแค่ไหน ก็ยังมีคนมากมายที่ดีใจที่ได้พบเธอ',{ending:true});}
    if(answer==='read') return say('A Letter for Pixels','',{letter:true,puzzle:id,choices:['finish']});
    return say('The Green Treasure','นี่คือกล่องสมบัติอย่างนั้นเหรอ…',{treasure:true,puzzle:id,choices:['read']});
  }
  return say(object.label,object.text || 'ลองสำรวจสิ่งของอื่นในห้อง');
}

export const SAVE_KEY='pixels-green-treasure-v1';
export function loadStory() {
  try {
    const s=JSON.parse(localStorage.getItem(SAVE_KEY));
    if(s && Number.isInteger(s.chapter) && CHAPTERS[s.chapter] && Array.isArray(s.inventory) && Array.isArray(s.photos) && Array.isArray(s.stars) && Number.isInteger(s.memoryStep)) return s;
  } catch { /* storage can be unavailable */ }
  return null;
}
export function saveStory(story) {
  try {localStorage.setItem(SAVE_KEY,JSON.stringify(story));} catch { /* keep playing */ }
}
