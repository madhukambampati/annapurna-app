import { race } from '../../sims/dsa/algorithms'
import type { Experiment, Frame, Values } from '../types'
import { bar, check, choose, slider } from './helpers'

export const scope: Experiment = {
  id:'execution-scope',sim:0,level:'Beginner',title:'Follow a name from memory to output',minutes:14,
  concepts:['Variables and memory','Stored value vs printed output','Execution order','Loops and conditions','Functions and return values','Scope'],
  definition:'A variable is a name referring to a value in memory. Assigning a value changes what that name refers to. Printing shows a value on screen. A later assignment does not rewrite earlier output.',
  purpose:'Read a small Python program one line at a time and find why the screen still shows an old total after a calculation.',
  analogy:'A printed statement stays the same when your account balance changes. A clerk can calculate a new balance on a separate worksheet and return it for you to record.',
  mechanics:[
    'Read the right side of = first, then connect the name on the left to the result. A function is a reusable set of instructions defined with def. Parentheses name its inputs. A colon introduces the indented block belonging to a line.',
    'Calling the function creates a private set of names. Scope describes where a name can be used. The total inside this function and the outer total are different names, even though they have the same spelling.',
    'A for loop takes one number at a time from the list. An if runs the indented addition only when the number is greater than zero. A return hands the result back to the caller. Only print sends it to the displayed output.'
  ],
  example:'A dispatch desk starts at 10 parcels. It receives 2, ignores a cancelled entry of −1 and receives 3. The function returns 15. The caller must use this result to update the running total.',
  mistake:'Calling a function and ignoring its returned number leaves the old outer total in place. This example uses immutable integers, so the function cannot change the caller’s number in place.',
  tradeoff:'This is a trace of one fixed Python program. It shows names and values, not physical memory addresses or the internal interpreter stack. A function that mutates a shared list can have a different effect.',
  task:'Predict both printed numbers. Trace the ignored return, then save it at the call site. Change the first delivery and verify that the first printed line stays 10.',
  repair:'Choose “Assign the returned value”. Follow the inner total until return, then check the outer name and both printed lines.',
  controls:[slider('first','First delivery',1,6,'parcels'),choose('assign','Caller','Ignore the return','Assign the returned value')],
  initial:{first:2,assign:0},broken:{first:4,assign:0},fixed:{first:2,assign:1},
  run(v) {
    const call=`${v.assign?'total = ':''}receive(total, [${v.first}, -1, 3])`
    const code=['def receive(total, deliveries):','    for count in deliveries:','        if count > 0:','            total = total + count','    return total','total = 10','print(total)',call,'print(total)']
    const frames: Frame[]=[]
    let outer:number|undefined, local:number|undefined, count:number|undefined
    const output:number[]=[]
    function step(line:number,action:string,why:string) {
      frames.push({actor:`Python · line ${line}`,action,why,
        state:{'Outer total':outer??'Unset','Local total':local??'Out of scope',Count:count??'Unset',Output:output.join(' then ')||'Empty'},
        code:code.map((s,i)=>`${line===i+1?'▶':' '} ${i+1} ${s}`).join('\n'),
        bars:[bar('Outer total',outer??0,20),bar('Local total',local??0,20)]})
    }
    step(1,'Define receive','Python records the function. Its indented body waits for a call.')
    outer=10
    step(6,'Set the starting count','The outer name total now refers to 10. Nothing has appeared on screen.')
    output.push(outer)
    step(7,'Print the starting count','Printing shows 10 and leaves the name unchanged.')
    local=outer
    step(8,'Call receive','Pass the starting value and delivery list. The function gets a separate local total.')
    for(const delivery of [v.first!,-1,3]){
      count=delivery
      step(2,'Read the next delivery','The loop binds count to one number from the list.')
      step(3,'Check whether count is positive',count>0?'The condition is true. Continue into the addition.':'The condition is false. Skip the addition.')
      if(count>0) {
        local+=count
        step(4,'Update only the local name',`Add ${count} to the previous local total. The outer name still refers to 10.`)
      }
    }
    step(2,'Check for another delivery','No deliveries remain. Leave the loop and continue on line 5.')
    step(5,`Return ${local}`,'Send the local result back to the paused caller. Returning a value does not print it.')
    if(v.assign) outer=local
    count=undefined
    local=undefined
    step(8,'Finish the call',v.assign?'The assignment rebinds the outer name to the result.':'The caller discards the result. The original name still refers to 10.')
    output.push(outer)
    step(9,'Print the outer total','Read the current outer value. Earlier printed lines stay unchanged.')
    const expected=13+v.first!, ok=outer===expected
    return {frames,ok,result:ok?'Both printed lines agree with the expected counts.':'The return was lost. Inspect line 8 after the function finishes.',metrics:{Expected:expected,Stored:outer,'Printed lines':output.join(' then ')}}
  },
  questions:[
    check('The function returns 17 and the caller ignores it. What does line 9 print?', ['17','10','Nothing'],1,['The return was ignored.','The outer total was never reassigned.','The print call still runs.']),
    check('What happens when count is −1?', ['Skip the addition','Stop the function','Subtract one'],0,['The condition is false. The loop continues.','There is no return inside that condition.','Only positive deliveries are added.'])
  ],
  interview:{prompt:'Why can two names spelled total have different values?',answer:'The function binds a local parameter. Assignment changes that binding. The outer name remains unchanged until the caller assigns the returned result.',followUp:'What if the function edited a shared list instead?'},
  sources:[['Python · Control flow and functions','https://docs.python.org/3/tutorial/controlflow.html'],['Python · Scopes and namespaces','https://docs.python.org/3/tutorial/classes.html#python-scopes-and-namespaces']]
}

export function shelf(v: Values) {
  const n = [7, 15, 31][v.size!]!
  const files = Array.from({length:n}, (_,i) => i+1)
  if (v.mix) { files[1] = n-1; files[n-2] = 2 }
  return files
}

export const search: Experiment = {
  id:'search-cases',sim:0,level:'Beginner',title:'When does the faster search lose?',minutes:13,
  concepts:['Linear search vs binary search','Algorithm complexity','Best, average and worst cases'],
  definition:'Search finds a requested value. Linear search checks one slot after another. Binary search checks a middle slot and discards half of an ordered range after each miss.',
  purpose:'Compare the effort of finding one file with the effort across many possible requests. Discover why the order of records is a correctness requirement.',
  analogy:'You can scan a shelf from the left or use increasing file numbers to jump to the right section. A misplaced file breaks the shortcut.',
  mechanics:[
    'One check means reading and comparing a slot. Positions begin at zero. At each step both methods perform one check unless they already stopped. Binary search rounds the middle position down.',
    'Best and worst count the fewest and most checks. For a uniform successful search, average all counts over targets actually present, treating each as equally likely. A missing target is separate from that average.',
    'For n sorted distinct items the best case is one check for either search. Linear search averages (n + 1) / 2 checks and can take n. Binary search takes at most floor(log₂ n) + 1 for n ≥ 1. That is the number of halvings down to one, plus the final check.',
    'O(n) describes a linear upper bound. O(log n) describes logarithmic growth. Doubling the sorted input adds at most one middle check to the worst case. Neither bound tells you which wins a particular race.'
  ],
  example:'For the sorted numbers 1 through 7, target 1 wins on the first linear check. Target 4 wins on the first binary check. Over all seven present targets the totals are 28 linear checks and 17 binary checks.',
  mistake:'Do not call a quick wrong answer efficient. A binary search that happens to work on one shuffled target has still lost its guarantee.',
  tradeoff:'Sorting takes time, and maintaining order after writes takes more work. Binary search also assumes cheap access to the middle slot. Compare total costs for the expected mix of reads and updates.',
  task:'Misplace file 2 near the end and look for it. Find the comparison that discards it. Restore order and compare best, average and worst counts as the shelf grows.',
  repair:'Use sorted records and target 2. Verify both methods locate the file, then search for zero to compare misses.',
  controls:[choose('size','Shelf length','7 files','15 files','31 files'),slider('target','File number',0,31,'file ID'),choose('mix','File order','Increasing','Swap second and next-to-last')],
  initial:{size:0,target:1,mix:0},broken:{size:0,target:2,mix:1},fixed:{size:0,target:2,mix:0},
  run(v){
    const files = shelf(v), n = files.length
    const {steps,summary}=race(files,v.target!)
    const frames:Frame[]=steps.map(({linear,binary},i)=>({
      actor:`Round ${i}`,action:i?'Compare the active positions':'Inspect the shelf',
      code:files.map((x,j)=>j===binary.index?'['+x+']':String(x)).join(' '),
      state:{'Linear reads':files[linear.index]??'None','Binary reads [ ]':files[binary.index]??'None','Linear checks':linear.checks,'Binary checks':binary.checks},
      why:`Linear · ${linear.note} Binary · ${binary.note} Finished positions stay visible.`,bars:[bar('Linear checks',linear.checks,n),bar('Binary checks',binary.checks,n)]
    }))
    const all=files.map(x=>race(files,x).steps.at(-1)!)
    const rows=(['linear','binary'] as const).map(kind=>{
      const checks=all.map(pair=>pair[kind].checks)
      const misses=all.filter(pair=>!pair[kind].found).length
      return [kind,misses?'Invalid':Math.min(...checks),misses?'Invalid':(checks.reduce((s,x)=>s+x,0)/n).toFixed(2),misses?'Invalid':Math.max(...checks),misses]
    })
    const ok=!v.mix
    const result=ok?summary+' The table tests every present file separately.':summary+' Invalid summaries exclude methods that missed a present file.'
    const metrics={'Target':v.target!,'Files':n,'Binary misses on present files':rows[1]![4]!}
    frames.push({actor:'Audit',action:'Repeat for every present target',state:metrics,why:result,tone:ok?'ok':'error'})
    return {frames,metrics,ok,result,table:{headers:['Search','Best','Average','Worst','Wrong misses'],rows}}
  },
  questions:[
    check('For 7 files with equally likely present targets, how many linear checks on average?', ['1','4','7'],1,['That is the best case.','1 through 7 sum to 28. Divide by 7.','That is the worst case.']),
    check('Which assumption permits discarding half after one comparison?', ['A fast processor','Odd list length','Sorted values'],2,['Speed cannot supply ordering.','Even lists can be searched too.','The middle value bounds the values on either side.'])
  ],
  interview:{prompt:'Why might you deliberately use linear search?',answer:'For a small unsorted list and one lookup, scanning may cost less than sorting. A frequently requested first item can also make the typical scan short.',followUp:'How would a workload dominated by misses change the comparison?'},
  sources:[['Princeton Algorithms · Analysis of algorithms','https://algs4.cs.princeton.edu/14analysis/'],['NIST Dictionary of Algorithms · Binary search','https://xlinux.nist.gov/dads/HTML/binarySearch.html']]
}
