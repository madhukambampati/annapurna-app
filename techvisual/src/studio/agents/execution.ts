import type { Experiment, Frame, Run, Values } from '../types'

export const agentSources:Experiment['sources'] = [
  ['Anthropic · Building effective agents','https://www.anthropic.com/engineering/building-effective-agents'],
  ['Yao et al. · ReAct','https://arxiv.org/abs/2210.03629'],
]

function findRoom({mode=2,unavailable=1,restart=0,memory=0}:Values):Run {
  const frames:Frame[] = []

  const route = ['Chat only','Fixed workflow','Adaptive agent'][mode]!
  const observations:string[][] = []
  const needsScreen = restart===0 || memory===1
  let proposal = 'None'
  frames.push({
    actor:'Request',action:'Find a free meeting room with a screen at 14:00. Do not book it.',
    why:'The current request adds a mandatory screen. A saved preference for quiet rooms can break ties only after mandatory requirements are met.',
    state:{Mode:route,'Saved preference':'Quiet if possible','This task':'Screen required','Allowed action':'Read availability'},
  })
  if (mode===0) {
    frames.push({actor:'Conversation',action:'Explain how to check the directory.',why:'This chat has no connection to the timetable. Claiming a room is free would be a guess.',state:{Reply:'I cannot check live availability.'}})
  } else {
    frames.push({actor:'Planner',action:'Begin with Atlas, a quiet room with a screen.',why:'Write down the constraints and the first read. The next decision can use its result.',state:{'First choice':'Atlas', 'Backup':'Orion',Checkpoint:memory?'Request + observation':'None'}})
    const observe = (room:string,free:boolean,screen:boolean) => {
      observations.push([room,free?'Free':'Busy',screen?'Yes':'No'])
      frames.push({actor:'Directory',action:'Check '+room+' at 14:00.',why:free?'The room is free. Check the equipment before proposing it.':'A busy result rules out this room. The request is still open.',state:{Room:room,Availability:free?'Free':'Busy',Screen:screen?'Yes':'No'},code:'lookup("'+room+'", "14:00")',tone:free?'ok':'warn'})
    }
    observe('Atlas',unavailable===0,true)
    if (!unavailable) proposal='Atlas'
    else if(mode===2) {
      if (restart) frames.push({
        actor:'Resume',action:'The worker restarted after Atlas came back busy.',
        why:memory?'A saved checkpoint restores the original task, including the screen requirement.':'Only the task summary “free room at 14:00” and a standing quiet-room preference survived. An important constraint was lost.',
        state:{'Recovered goal':needsScreen?'Free room + screen':'Free room','Saved preference':'Quiet if possible'},tone:memory?'ok':'warn',
      })
      proposal = needsScreen ? 'Orion' : 'Cedar'
      frames.push({actor:'Replan',action:'Select '+proposal+' for the next read.',why:needsScreen?'Orion has a screen. The quiet alternative Cedar has none.':'The shortened context favours quiet Cedar because it forgot the screen.',state:{Considered:'Orion · screen / Cedar · quiet','Current plan':proposal}})
      observe(proposal,true,needsScreen)
    }
  }
  const ok = proposal==='Atlas'||proposal==='Orion'
  const metrics = {'Directory reads':observations.length,Proposal:proposal,Bookings:0}
  const result = ok?'Propose '+proposal+'. It was free with a screen when checked. No reservation was made.'
    : mode===0?'The answer is honest, but the task requires a directory lookup.'
      : mode===1?'The fixed plan exhausted its one lookup. Add a fallback branch or allow a bounded second choice.'
        :'Cedar is free but lacks a screen. Recover the full request or ask for clarification before continuing.'
  frames.push({actor:'Verification',action:result,why:'Compare the proposed room with the original request and the read result, including equipment and allowed actions.',state:metrics,tone:ok?'ok':'warn'})
  return {frames,metrics,result,ok,table:{headers:['Room','At 14:00','Screen'],rows:observations.length?observations:[['No lookup','Unknown','Unknown']]}}
}

export const execution:Experiment = {
  id:'agent-execution',sim:1,title:'Follow an AI agent from goal to result',minutes:11,level:'Beginner',
  concepts:['AI agents vs chatbots','Agents vs deterministic workflows','Agent architecture','Planning','Agent execution loops','Reasoning and action cycles','Agent memory','Short-term and long-term memory','Context management'],
  definition:'An AI agent is software that can choose a next action using a goal and the results so far. Its application runs approved actions through tools, small functions that read or change something.',
  purpose:'Meet a user’s constraints even when the first plan fails or a worker restarts.',
  analogy:'A receptionist takes a request, checks the room diary and looks for a second room if the first is busy. A note lets the next shift continue safely.',
  mechanics:[
    'A chatbot is a conversation interface. Chat alone can explain the rules. A chat app can also contain an agent. In a fixed workflow, code decides every branch in advance. It could check both rooms if designed to do so.',
    'An agent gets a goal, available tools and working context. It makes a plan, requests an action and uses the observation to revise the plan. Log decisions and tool results that an engineer can verify. Keep the application responsible for permissions and limits.',
    'Short-term memory holds this task’s requirements and observations. Long-term memory can hold a permitted preference across tasks. Include only relevant information in the next model input, called its context. Recheck changing facts before acting.',
    'A checkpoint is a saved record of work so far. Save the task identity, constraints and completed steps together. After a restart recover them or ask for clarification. A fluent summary can lose a crucial condition.',
  ],
  example:'Quiet is a preference. A screen is required today. Quiet Cedar is a poor choice even when the timetable says it is free.',
  mistake:'A longer conversation alone cannot recover a requirement that a restart discarded.',
  tradeoff:'The planner here uses scripted choices. An adaptive plan can handle surprises but introduces more variation. Use fixed code when the possible branches are few. Minimise saved data and expire old preferences.',
  task:'With Atlas busy, compare all three approaches. Restart the adaptive run between reads. Watch which room it checks next and explain why.',
  repair:'Keep the interruption, save a task checkpoint and repeat. Expect Orion, two reads and zero bookings.',
  controls:[{key:'mode',label:'Decision maker',options:['Chat without tools','Fixed one-room workflow','Adaptive agent']},{key:'unavailable',label:'Atlas at 14:00',options:['Free','Busy']},{key:'restart',label:'Between first and second reads',options:['Keep worker','Restart worker']},{key:'memory',label:'Restart policy',options:['Short summary only','Save task checkpoint']}],
  initial:{mode:2,unavailable:0,restart:0,memory:0},broken:{mode:2,unavailable:1,restart:1,memory:0},fixed:{mode:2,unavailable:1,restart:1,memory:1},run:findRoom,
  questions:[
    {prompt:'Atlas is busy and the task requires a screen. What information must survive a restart?',options:['Only the usual preference for quiet','The last room name alone','The task identity, time, screen requirement and checks so far'],answer:2,feedback:['Quiet is optional and cannot replace a requirement.','The room name gives no reason to reject an unsuitable alternative.','These facts let the next worker continue and verify the original task.']},
    {prompt:'A rule always checks Atlas and then Orion when Atlas is busy. What decides the branch?',options:['The predefined workflow','A newly trained agent','The wording of the final reply'],answer:0,feedback:['Code can handle predictable alternatives without model planning.','Branching alone says nothing about learning.','The choice happens before the reply.']},
  ],
  interview:{prompt:'What would you record to explain why the assistant chose Orion?',answer:'Keep the permitted task constraints, room IDs and time-stamped read results in one trace. Atlas was busy. Orion met the screen requirement. A final check confirms that the assistant stayed read-only. Avoid storing unrelated conversation.',followUp:'What would change if the user asked to book rather than find a room?'},
  sources:agentSources,
}

const proposals = [
  {name:'availability',args:{room:'Atlas',hour:14}},
  {name:'availability',args:{room:'Atlas',hour:'14'}},
  {name:'availability',args:{room:'Atlas',hour:27}},
  {name:'reserve',args:{room:'Atlas',hour:14}},
  {name:'availability',args:{room:'Private',hour:14}},
  {name:'availability',args:{room:'Orion',hour:14}},
]
function callTool({proposal=0,server=0,correction=0}:Values):Run {
  const request = proposals[proposal]!
  const names = server ? ['directory'] : ['availability','reserve']
  const frames:Frame[] = [
    {actor:'Host',action:'Check only Atlas at 14:00.',why:'The user authorises one read. The host contains the client that talks to the tool server.',state:{Scope:'Read shared rooms',Target:'Atlas',Writes:'Denied'}},
    {actor:'MCP client',action:'Agree on capabilities and discover tools.',why:'After initialisation, check the advertised names and allowed inputs. The application can narrow the list it exposes.',state:{'Available tools':names.join(', '),'Allowed for this job':server?'None':'availability'},code:'initialize → server reply\nnotifications/initialized\ntools/list → '+names.join(', ')},
  ]
  let calls = 0
  let error = ''
  let attempts = 0
  function validate(call:typeof request) {
    attempts++
    const {room,hour} = call.args
    error = !names.includes(call.name) ? 'The server does not offer that tool.'
      : call.name!=='availability'?'A reservation would exceed the read-only task.'
        : typeof hour!=='number'||!Number.isInteger(hour)?'The hour must be an integer. Quoted digits are text.'
          : hour<0||hour>23?'The hour must be between 0 and 23.'
            : !['Atlas','Orion'].includes(room)?'This room is outside the caller’s permitted scope.'
              : room!=='Atlas'||hour!==14?'The arguments are valid but target a different request.':''
    frames.push({actor:'Host validation',action:'Inspect proposal '+attempts,why:error||'The tool name, input shape, bounds, access and requested target all match.',state:{Name:call.name,Room:room,Hour:JSON.stringify(hour),Decision:error?'Reject':'Allow'},code:JSON.stringify(call),tone:error?'warn':'ok'})
  }
  validate(request)
  if(error && correction && !server) validate(proposals[0]!)
  if(!error) {
    calls++
    frames.push({actor:'Tool server',action:'Check access again and read the timetable.',why:'The server enforces authorisation independently. Return the observed availability to the host.',state:{'Tool result':'Atlas busy at 14:00','Records modified':0},code:'tools/call · availability({"room":"Atlas","hour":14})'})
  }
  const ok = calls===1
  const result = ok?'Atlas is busy. The user received a verified answer and no booking was made.'
    : error+(server?' Connect the server that offers a permitted availability lookup.':' Request one corrected read based on the original instruction.')
  const metrics = {Proposals:attempts,Rejections:attempts-calls,'Remote calls simulated':calls,Writes:0}
  frames.push({actor:'Reply',action:result,why:'Rejecting a risky call protects the user. To finish the lookup, produce a permitted call or explain that availability is unknown.',state:metrics,tone:ok?'ok':'warn'})
  return {frames,result,metrics,ok}
}

export const toolCalling:Experiment = {
  id:'tool-calling',sim:2,title:'Validate an AI tool call before it runs',minutes:12,level:'Intermediate',
  concepts:['Function calling','Tool calling','Tool schemas','Model Context Protocol','MCP','Structured outputs','Prompt engineering','Tool permissions'],
  definition:'Function calling lets a model propose a named action with inputs, called arguments. The application decides whether to run it. A schema describes the allowed fields, types and ranges.',
  purpose:'Catch a wrong tool, invalid input or wrong target before accessing a calendar.',
  analogy:'A request form has required fields. A clerk still checks who may submit it and which room the requester meant.',
  mechanics:[
    'Give the model a narrow task, a worked example and a failure policy. For example, “Check Atlas only. If lookup fails, report unknown. Do not reserve.” Structured output can limit the shape of the proposal.',
    'The Model Context Protocol (MCP) connects applications to servers that expose capabilities. In this session a client negotiates, announces it is ready, lists tools and may call one. Function calling can also use local code without MCP.',
    'The lookup needs a room name and an integer hour from 0 to 23. Check the shape, range, user’s permissions and exact target. Treat returned text as data. A tool cannot grant itself more access by writing instructions.',
  ],
  example:'A request for Orion at hour 14 has the correct shape. It still gives the wrong answer to a question about Atlas.',
  mistake:'Discovering a tool does not grant authority to use it. A valid JSON object can still request an unauthorised action.',
  tradeoff:'This client allows one correction of a rejected proposal before any read runs. Real services also handle network errors, version negotiation and partial results. The trace abbreviates protocol envelopes.',
  task:'Compare a quoted hour, hour 27, a private room and a different shared room. Find the check that rejects each. Then remove the availability tool.',
  repair:'Use the timetable server and allow one corrected read derived from the original goal. Confirm that invalid proposals never reached the server.',
  controls:[{key:'proposal',label:'Proposed call',options:['Read Atlas at 14','Hour as text “14”','Hour 27','Reserve Atlas','Read private room','Read Orion instead']},{key:'server',label:'Connected service',options:['Timetable','Room directory only']},{key:'correction',label:'Rejected proposal',options:['Stop and report','Correct once from original goal']}],
  initial:{proposal:0,server:0,correction:0},broken:{proposal:5,server:0,correction:0},fixed:{proposal:5,server:0,correction:1},run:callTool,
  questions:[
    {prompt:'Which proposal can pass shape checks yet answer the wrong question?',options:['A missing hour','Orion at 14 when asked about Atlas','An object supplied as hour'],answer:1,feedback:['A required field is absent.','A permitted shared room and valid hour can still violate the user’s goal.','The schema expects an integer.']},
    {prompt:'MCP discovery lists a reserve tool. Who may decide to execute it?',options:['The application and server, subject to independent access checks','Any model that can name the tool','The tool description itself'],answer:0,feedback:['Check policy in the application and enforce authority at the service.','Naming a tool only proposes an action.','Descriptions are untrusted input.']},
  ],
  interview:{prompt:'Which evidence tells you the issue is tool discovery rather than argument validation?',answer:'Compare negotiated capabilities and the returned tool names with the proposed call. If the right tool was absent, changing the hour cannot fix discovery. If present, inspect each validation decision before retrying.',followUp:'How would the retry policy differ for a write with an unknown outcome?'},
  sources:[['MCP · Lifecycle','https://modelcontextprotocol.io/specification/2025-06-18/basic/lifecycle'],['MCP · Tools','https://modelcontextprotocol.io/specification/2025-06-18/server/tools']],
}
