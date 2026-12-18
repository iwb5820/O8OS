// Match published ranges and discrete values only. Never infer current from watts.
export function matchesPower(p,{kind,vin,vout,amps,watts,isolation}){
  if(kind && p.kind!==kind)return false
  if(isolation && p.isolation!==isolation)return false
  if(vin && !(p.input && vin>=p.input[0] && vin<=p.input[1]))return false
  if(vout && !(p.outputs?.includes(+vout) ||
    (p.range && vout>=p.range[0] && vout<=p.range[1])))return false
  if(amps && !(p.amps>=amps))return false
  if(watts && !(p.watts>=watts))return false
  if(amps && vout && p.watts && amps*vout>p.watts*(1+Number.EPSILON))return false
  return true
}

export function powerLabels(p){
  return [p.input?p.input.join('–')+' V '+p.kind:'全电压范围 AC',
    p.outputs?p.outputs.join(' / ')+' V':p.range?p.range.join('–')+' V':'多路',
    p.amps?p.amps+' A':'—',p.watts?p.watts+' W':'—']
}
export function describePower(p){
  const [input,output,current,power]=powerLabels(p)
  const isolation={yes:'隔离',no:'非隔离'}[p.isolation]
  return [p.topology,isolation,'输入 '+input,'输出 '+output,'电流上限 '+current,'功率 '+power].filter(Boolean).join(' · ')
}

export function describeRequest(q){
  return [q.kind,q.vin&&'输入 '+q.vin+' V',q.vout&&'输出 '+q.vout+' V',
    q.amps&&'电流至少 '+q.amps+' A',q.watts&&'功率至少 '+q.watts+' W',
    {yes:'隔离',no:'非隔离'}[q.isolation]].filter(Boolean).join(' · ')||'全部已整理参数的方案'
}
