import './catalogue-art.css';

/** A binary search tree, the same records before/after sorting, and a Bell circuit. */
export function ScienceArt({ id }: { id: string }) {
  return (
    <svg className="catalogue-art science-art" viewBox="0 0 240 86" data-topic={id} aria-hidden="true" focusable="false" fill="none" strokeLinecap="round">
      {id === 'data-structures' ? (
        <g stroke="#62edc8">
          <path d="M120 14 68 43 40 72M68 43l28 29M120 14l52 29-28 29M172 43l28 29" opacity=".6" strokeWidth="1.6"/>
          <path d="m120 14-52 29 28 29" className="catalogue-art__signal" pathLength="100"/>
          {[[120,14,40],[68,43,20],[172,43,60],[40,72,10],[96,72,30],[144,72,50],[200,72,70]].map(([x,y,n]) =>
            <g key={n} transform={`translate(${x} ${y})`}>
              <circle r="11.5" fill={n === 30 ? '#067865' : '#103044'} strokeWidth="1.4" />
              <text textAnchor="middle" y="3.8" fontSize="11" fontWeight="700" fill="white" stroke="none">{n}</text>
            </g>)}
        </g>
      ) : id === 'algorithms' ? (
        <g>
          {[[4,1,6,2,5,3],[1,2,3,4,5,6]].map((r,i) =>
            <g key={i} transform={`translate(${16+i*128} 68)`}>
              <path d="M0 4h80" stroke="#86a6e3"/>
              {r.map((n,k) => <rect key={n} x={2+k*13} y={-n*8} width="10" height={n*8} rx="2.5" fill={n === 4 ? '#ffcd78' : i ? '#68e1ff' : '#86a6ff'} fillOpacity={.6+n/15}/>)}
            </g>)}
          <path d="M106 43h27m-8-8 8 8-8 8" strokeWidth="2" stroke="#c5defe" />
        </g>
      ) : (
        <g stroke="#b7a1ff" strokeWidth="1.8">
          <path d="M15 25h155M15 61h155M96 25v36"/>
          <rect x="37" y="12" width="26" height="26" fill="#543db6" rx="5" />
          <text x="50" y="30" fontWeight="700" textAnchor="middle" fontSize="14" fill="white" stroke="none">H</text>
          <circle cx="96" cy="25" r="4.5" fill="#c9bfff"/>
          <circle cx="96" cy="61" r="10" />
          <path d="M96 51v20"/>
          {[25,61].map(y => <g key={y} transform={`translate(143 ${y})`}>
            <rect x="-13" y="-13" width="26" height="26" rx="5" fill="#20194c"/>
            <path d="M-8 4a8 8 0 0 1 16 0M0 5l5-11" stroke="#eeeaff"/>
          </g>)}
          <path d="M182 17h43" stroke="#51e0fb" strokeWidth="5" transform="translate(0 8)"/>
          <path d="M182 61h43" stroke="#51e0fb" strokeWidth="5"/>
          <g stroke="none" fontSize="10" textAnchor="middle" fill="#eeeaff"><text x="203" y="17">00</text><text x="203" y="53">11</text></g>
        </g>
      )}
    </svg>
  );
}
