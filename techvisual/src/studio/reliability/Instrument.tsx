import type { ReactNode } from 'react'
import type { Experiment, Frame, Values } from '../types'
import { race } from '../../sims/dsa/algorithms'
import { shelf } from './fundamentals'
import { duplicateCounts, riskCases } from './classification'
import { percent } from './helpers'
import { repeated, sampleGroup } from './statistics'
import './instrument.css'

type Props = { model: Experiment; input: Values; frame: Frame; index: number }
const teal = '#5ae4d6'
const amber = '#ffbe56'
const soft = '#c8e6fc'
const paper = '#0a172e'
const slate = '#213d61'

function Plate({ caption, height, children }: { caption: string; height: number; children: ReactNode }) {
  return <svg className="reliability-chart" width="100%" viewBox={`0 0 312 ${height}`} role="img"
    aria-label={caption} fill="white" fontSize={13} fontWeight={550}>
    <title>{caption}</title>
    <rect width={312} height={height} rx="10" fill={paper} />
    {children}
  </svg>
}

function Chances({ model, input, index }: Props) {
  const streak = model.id === 'consecutive-success'
  const k = input.k!
  const count = Math.min(k, Math.max(1, streak ? index - 1 : index + 1))
  const rate = input.success! / 100
  const x = (i: number) => k === 1 ? 170 : 50 + 244 * i / (k - 1)
  const y = (p: number) => 130 - 90 * p
  const series = Array.from({ length: count }, (_, i) =>
    input.archive ? sampleGroup(10, Math.round(rate * 10), i + 1) :
      repeated(rate, i + 1, streak ? input.shared! / 100 : 0))
  const { any, all } = series.at(-1)!
  const title = `${count} of ${k} attempts. At least one win ${percent(any)}. Every attempt wins ${percent(all)}.`
  return <Plate caption={title} height={174}>
    <circle cx="14" cy="17" r="5" fill={teal} />
    <text x="25" y="22" fill={teal}>Any · {percent(any)}</text>
    <path d="M169 11 l6 6 -6 6 -6 -6 Z" fill={amber} />
    <text x="181" y="22" fill={amber}>All · {percent(all)}</text>
    {[1,.5,0].map(p => <g key={p}>
      <text x="41" y={y(p)+4} textAnchor="end" fill={soft} fontSize={12}>{p*100}%</text>
      <path d={`M50 ${y(p)} H299`} stroke="#395172" />
    </g>)}
    {Array.from({length:k}, (_,i) => <text key={i} x={x(i)} y="149" textAnchor="middle"
      fill={i === count-1 ? teal : soft}>{i+1}</text>)}
    {(['any','all'] as const).map(metric =>
      <polyline key={metric} fill="none" stroke={metric === 'any' ? teal : amber}
        points={series.map((point,i) => `${x(i)},${y(point[metric])}`).join(' ')}
        strokeWidth={2.2} strokeDasharray={metric === 'all' ? '5 3' : undefined} />)}
    {series.map((point,i) => <g key={i}>
      <circle cx={x(i)} cy={y(point.any)} r={i === count - 1 ? 6 : 4} fill={paper} stroke={teal} strokeWidth={2} />
      <path d={`M${x(i)} ${y(point.all)-4} l4 4 -4 4 -4 -4 Z`} fill={amber} />
    </g>)}
    <text x="170" y="166" textAnchor="middle" fill={soft}>Attempts per group</text>
  </Plate>
}

function Matrix({input,index}: Props) {
  const {tp,fp,fn,tn} = duplicateCounts(input)
  const cells = [
    [tp,'Caught'], [fn,'Missed'], [fp,'False alarm'], [tn,'Correct pass']
  ] as const
  const title = `Of ${tp+fn} duplicates, ${tp} flagged and ${fn} missed. Of ${fp+tn} valid orders, ${fp} flagged and ${tn} passed.`
  return <Plate caption={title} height={176}>
    <text x="13" y="23" fill={soft}>Ledger</text>
    <text x="138" y="23" textAnchor="middle">Flagged</text>
    <text x="249" y="23" textAnchor="middle">Allowed</text>
    <text x="13" y="69">Duplicate</text>
    <text x="13" y="137">Valid</text>
    {cells.map(([n,label], i) => {
      const colour = i === 0 || i === 3 ? teal : amber
      const active = index === 1 + i % 2
      return <g key={label} transform={`translate(${86+111*(i%2)} ${34+68*Math.floor(i/2)})`}>
        <rect width="104" height="62" rx="7" fill={slate} stroke={active ? 'white' : 'none'} strokeWidth={2} />
        <text x="52" y="26" textAnchor="middle" fontSize={21} fontWeight={750} fill={colour}>{n}</text>
        <text x="52" y="44" textAnchor="middle" fontSize={12}>{label}</text>
        <path d="M8 53 H96" stroke={paper} strokeWidth="4" />
        <path d={`M8 53 h${n*.88}`} stroke={colour} strokeWidth="4" />
      </g>
    })}
  </Plate>
}

function Threshold({ input,index }: Props) {
  const cutoff = input.cutoff!
  const mark = Math.min(index,riskCases.length - 1)
  const x = (score:number) => 20+2.72*score
  const line = x(cutoff)
  const [score,duplicate] = riskCases[mark]!
  const title = `Order ${mark+1}, ${duplicate ? 'duplicate' : 'valid'}, score ${score}. ${score >= cutoff ? 'Flagged' : 'Allowed'} at a cutoff of ${cutoff}.`
  return <Plate caption={title} height={147}>
    <circle cx="17" cy="18" r="5" fill={teal} />
    <text x="30" y="23">Valid</text>
    <path d="M103 12 l6 6 -6 6 -6 -6 Z" fill={amber} />
    <text x="115" y="23">Duplicate</text>
    <text x="300" y="23" textAnchor="end" fill={soft}>Cutoff {cutoff}</text>
    <rect x="20" y="36" width={line-20} height="62" rx="3" fill={slate}/>
    <rect x={line} y="36" width={Math.max(0,292-line)} height="62" rx="3" fill="#145652"/>
    <path d={`M${line} 31 V102`} stroke="white" strokeDasharray="4 2" strokeWidth="2"/>
    {riskCases.map(([risk,isDuplicate],i) => {
      if (i > mark) return null
      const cy = isDuplicate ? 52 : 82
      return <g key={risk} transform={`translate(${x(risk)} ${cy})`}>
        {i===mark && <circle r="11" stroke="white" strokeWidth="2" fill={paper} />}
        {isDuplicate ? <path d="M0 -6 l6 6 -6 6 -6 -6 Z" fill={amber}/> : <circle r="5" fill={teal}/>}
      </g>
    })}
    {[0,25,50,75,100].map(n => <text key={n} x={x(n)} y="116" textAnchor="middle" fill={soft}>{n}</text>)}
    <text x="156" y="137" textAnchor="middle">Review scores at or above {cutoff}</text>
  </Plate>
}

function Memory({ frame }: Props) {
  const outer = frame.state['Outer total']!
  const local = frame.state['Local total']!
  const output = String(frame.state.Output)
  return <Plate caption={`Outer total ${outer}. Local total ${local}. Printed output ${output}.`} height={154}>
    {[['Outer scope',outer],['Function scope',local]].map(([name,value],i) => <g key={name} transform={`translate(${12+i*148} 11)`}>
      <text x="70" y="14" textAnchor="middle" fill={i?amber:teal}>{name}</text>
      <rect y="24" width="140" height="55" rx="7" fill={slate} />
      {typeof value === 'number' ? <>
        <text x="10" y="56" fontFamily="monospace">total</text>
        <path d="M56 51 H86 m-6 -5 6 5 -6 5" fill="none" stroke={soft} strokeWidth="2"/>
        <circle cx="112" cy="51" r="18" fill={paper} stroke={i?amber:teal}/>
        <text x="112" y="56" textAnchor="middle" fontWeight={700}>{value}</text>
      </> : <text x="70" y="56" textAnchor="middle" fill={soft}>{value}</text>}
    </g>)}
    <rect x="12" y="100" width="288" height="43" rx="6" fill="#142849" />
    <text x="22" y="126" fill={soft}>Printed</text>
    <text x="91" y="126" fontFamily="monospace">{output}</text>
  </Plate>
}

function Shelf({input,index}: Props) {
  const values = shelf(input)
  const {steps} = race(values,input.target!)
  const {linear,binary} = steps[Math.min(index,steps.length-1)]!
  const fileAt = (i:number) => values[i] ?? 'no file yet'
  const title = `Search for ${input.target}. Linear at ${fileAt(linear.index)}. Binary at ${fileAt(binary.index)}. Dashed outlines are excluded from the binary search.`
  return <Plate caption={title} height={66 + 36*Math.ceil(values.length/8)}>
    <path d="M13 12 h16" stroke={teal} strokeWidth="4" />
    <text x="35" y="17">Linear</text>
    <path d="M102 12 h16" stroke={amber} strokeWidth="4" />
    <text x="124" y="17">Binary</text>
    <text x="299" y="17" textAnchor="end" fill={soft}>Find {input.target}</text>
    {values.map((n,i) => {
      const out = i < binary.low || i > binary.high
      return <g key={n} transform={`translate(${11 + i%8 * 37} ${31 + Math.floor(i/8)*36})`}>
        <rect width={31} height={28} rx={4} fill={out?paper:slate} stroke={out?'#8ea5c3':'none'} strokeDasharray="3 3"/>
        <text x="15.5" y="19" fill={out?soft:'white'} textAnchor="middle">{n}</text>
        {linear.index===i && <path d="M1 0 H30" strokeWidth={4} stroke={teal}/>}
        {binary.index===i && <path d="M1 28 H30" strokeWidth={4} stroke={amber}/>}
      </g>
    })}
    <text x={12} y={53+36*Math.ceil(values.length/8)} fill={soft} fontSize={12}>Dashed slots left the binary search.</text>
  </Plate>
}

export function Instrument(props: Props) {
  switch (props.model.id) {
    case 'pass-at-k':
    case 'consecutive-success': return <Chances {...props} />
    case 'confusion-matrix': return <Matrix {...props} />
    case 'precision-recall': return <Threshold {...props} />
    case 'execution-scope': return <Memory {...props} />
    case 'search-cases': return <Shelf {...props} />
    default: return null
  }
}
