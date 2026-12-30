// Read all rectangles together. Keep data-piece on the stationary outer box.
export function measure(root:HTMLElement){
  const seen=new Set<string>()
  const slots=[]
  for(const slot of root.querySelectorAll<HTMLElement>('[data-piece]')){
    const id=slot.dataset.piece
    if(!id || seen.has(id) || slot.querySelector('[data-piece]')) throw Error('Invalid, duplicate or nested slot: '+id)
    seen.add(id)
    const visual=slot.querySelector<HTMLElement>(':scope > [data-visual]')
    if(!visual) throw Error('Missing direct visual: '+id)
    const {left,top,width,height}=slot.getBoundingClientRect()
    if(!width || !height || getComputedStyle(slot).visibility==='hidden') continue
    slots.push({id,visual,width,height,x:left+window.scrollX+width/2,y:top+window.scrollY+height/2})
  }
  return slots
}
export function paint(home:ReturnType<typeof measure>[number],p:{x:number,y:number},angle:number){
  home.visual.style.transform='translate3d('+(p.x-home.x)+'px,'+(p.y-home.y)+'px,0) rotate('+angle+'rad)'
}
