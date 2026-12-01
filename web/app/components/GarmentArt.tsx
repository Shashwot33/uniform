import type { Garment } from '../../data/shop';

export const garmentPaths: Record<Garment, string> = {
  shirt: 'M117 113 94 123 67 173 89 184 105 155 105 239Q150 247 195 239V155L211 184 233 173 206 123 183 113 150 135Z',
  scrubs: 'M121 113 94 122 66 171 89 184 105 155 102 245Q150 251 198 245L195 155 211 184 234 171 206 122 179 113 150 148Z',
  blazer: 'M117 112 91 122 72 145 56 263 78 269 102 172 99 257Q126 265 150 252 174 265 201 257L198 172 222 269 244 263 228 145 209 122 183 112 174 137 150 176 126 137Z',
  jacket: 'M119 111 91 122 72 145 56 263 78 269 102 172 99 250Q150 262 201 250L198 172 222 269 244 263 228 145 209 122 181 111 150 130Z',
  coat: 'M119 111 91 122 72 145 56 263 78 269 102 172 90 322Q125 335 150 320 175 335 210 322L198 172 222 269 244 263 228 145 209 122 181 111 173 139 150 173 127 139Z',
  sweater: 'M118 112 92 123 73 145 56 260 78 267 102 175 98 244Q150 255 202 244L198 175 222 267 244 260 227 145 208 123 182 112 150 151Z',
  tie: 'M143 127 157 127 157 138 162 197 150 210 138 197 143 138Z',
  pants: 'M105 225Q150 230 195 225L199 311 191 455H160L150 323 140 455H109L101 311Z',
  skirt: 'M104 226Q150 233 196 226L217 340Q150 351 83 340Z',
  shoes: 'M111 446H138L140 463 136 475H95Q87 470 94 461ZM162 446H189L205 461Q213 470 205 475H164L160 463Z',
};
const details: Partial<Record<Garment,string>> = {
  shirt:'M120 117l13 29 17-12 17 12 13-29m-30 19v100m16-67h19v20h-19z',
  scrubs:'M122 122l28 34 28-34m-12 46h20v19h-20z',
  blazer:'M117 116l-13 29 16 3-5 16 35 31 35-31-5-16 16-3-13-29M150 192v58m16-26h24m-80 0h24',
  coat:'M119 115l-12 29 15 4-3 14 31 31 31-31-3-14 15-4-12-29m-31 78v126m-45-49h28v24h-28zm62 0h28v24h-28z',
  sweater:'M121 120l29 38 29-38m-76 115q47 10 94 0',
  jacket:'M150 132v117m-36-25 18-18m54 18-18-18',
  pants:'M150 235v59m-33-50-10 17m76-17 10 17',
  skirt:'M110 235 99 336m30-98-6 102m26-101v103m24-104 6 102m9-104 11 102',
  tie:'m142 154 16-6m-17 23 18-7m-20 26 21-8',
  shoes:'M99 461h31m40 0h31',
};
const framing: Record<Garment,string> = {
  shirt:'52 95 196 165', scrubs:'52 95 196 170', coat:'42 95 216 255', blazer:'42 95 216 192',
  jacket:'42 95 216 192', sweater:'42 95 216 192', tie:'104 117 92 105', pants:'83 211 134 258',
  skirt:'66 211 168 155', shoes:'75 421 150 70',
};

export function GarmentLayer({ kind, color, crest }: { kind: Garment; color: string; crest?: string }) {
  return <g>
    <path d={garmentPaths[kind]} fill={color} stroke="#18141e" strokeOpacity=".55" strokeWidth="2" strokeLinejoin="round" />
    <path d={details[kind]} fill="none" stroke="#191623" strokeOpacity=".34" strokeWidth="2" strokeLinecap="round" />
    <path d={details[kind]} transform="translate(1 -1)" fill="none" stroke="#fff" strokeOpacity=".17" strokeWidth="1" />
    {crest && ['shirt','coat','blazer','jacket','sweater','scrubs'].includes(kind) && <image href={crest} x="165" y="157" width="22" height="22" />}
  </g>;
}

export default function GarmentArt({ kind, color = '#344561', label }: { kind: Garment; color?: string; label?: string }) {
  return <svg viewBox={framing[kind]} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
    <GarmentLayer kind={kind} color={color} />
  </svg>;
}
