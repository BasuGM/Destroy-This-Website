export const tools = ['Grab','Bomb','Gravity','Magnet','Black Hole'] as const
export function shortcut(key:string) {
  if (key.toLowerCase()==='r') return 'Restore'
  return /^[1-5]$/.test(key) ? tools[Number(key)-1] : undefined
}
const remarks = [
  [100,'We were a frontend-only company.'], [90,'At least the backend is fine.'],
  [75,'There goes our Series A.'], [50,'We’ve informed management.'],
  [30,'Our designer is typing…'], [10,'Was that intentional?'], [0,'Everything looks great today.']
] as const
export function progress(ids:readonly string[]) {
  const all = new Set(ids), damaged = new Set<string>()
  return {
    record(id:string, distance:number, consumed=false) {
      if(all.has(id) && (consumed || distance>=24)) damaged.add(id)
    },
    reset(){ damaged.clear() },
    read(){
      const percent = all.size ? Math.floor(100*damaged.size/all.size) : 0
      return {percent, caption:remarks.find(([limit])=>percent>=limit)![1],
        title:percent===100?'It’s Over':percent>=30?'Please Stop':'Forma'}
    }
  }
}
