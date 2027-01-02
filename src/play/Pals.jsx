// The characters on the Play shelf, drawn for this site. Each stands on the bottom edge of its picture.
// How they move is in play.css: they blink on the shelf and play when their link is hovered or focused.

function Pal({ children }) {
  return (
    <svg viewBox="0 0 220 220" aria-hidden="true" className="pal">
      {children}
    </svg>
  );
}

function CalculatorPal() {
  const keys = [122, 144, 166].flatMap((y) => [78, 110, 142].map((x) => ({ x, y })));
  return (
    <Pal>
      <g className="hop">
        <path className="ink" d="M88 184v34M132 184v34M88 218h-12M132 218h12" />
        <path className="ink" d="M50 118q-22 4-24 26M170 118q22-4 26-30" />
        <rect className="ink body" x="50" y="34" width="120" height="152" rx="20" />
        <rect className="ink thin paper" x="64" y="50" width="92" height="50" rx="10" />
        <g className="face">
          <g className="eyes">
            <circle className="pupil" cx="94" cy="70" r="6" />
            <circle className="pupil" cx="126" cy="70" r="6" />
          </g>
          <path className="ink thin dark" d="M102 82q8 8 16 0" />
        </g>
        <text className="hello comic pupil" x="110" y="86" fontSize="34" textAnchor="middle">
          hello
        </text>
        {keys.map(({ x, y }) => (
          <circle key={`${x}-${y}`} className={x === 142 ? 'bright' : 'solid'} cx={x} cy={y} r="8" />
        ))}
      </g>
    </Pal>
  );
}

function PaddlePal() {
  return (
    <Pal>
      <path className="ink" d="M110 30v176" strokeDasharray="1 18" opacity="0.45" />
      <rect className="solid" x="14" y="116" width="16" height="102" rx="6" />
      <rect className="solid" x="190" y="116" width="16" height="102" rx="6" />
      <g className="rally">
        <path className="ink" d="M98 202v16h-9M122 202v16h9" />
        <circle className="ink bright" cx="110" cy="166" r="38" />
        <g className="eyes">
          <circle className="paper" cx="97" cy="158" r="11" />
          <circle className="paper" cx="123" cy="158" r="11" />
          <circle className="pupil" cx="99" cy="159" r="5" />
          <circle className="pupil" cx="125" cy="159" r="5" />
        </g>
        <path className="ink dark" d="M100 178q10 9 20 0" />
      </g>
    </Pal>
  );
}

function TicTacToePal() {
  return (
    <Pal>
      <g className="hop">
        <path d="M30 122L90 206M90 122L30 206" fill="none" stroke="var(--fg)" strokeWidth="24" strokeLinecap="round" />
        <g className="eyes">
          <circle className="paper" cx="49" cy="158" r="12" stroke="#0e0e0c" strokeWidth="3" />
          <circle className="paper" cx="73" cy="158" r="12" stroke="#0e0e0c" strokeWidth="3" />
          <circle className="pupil" cx="53" cy="159" r="5" />
          <circle className="pupil" cx="77" cy="159" r="5" />
        </g>
      </g>
      <g className="hop hop-late">
        <circle className="body" cx="160" cy="168" r="39" stroke="var(--signal)" strokeWidth="21" />
        <g className="eyes">
          <circle className="paper" cx="149" cy="163" r="10" />
          <circle className="paper" cx="171" cy="163" r="10" />
          <circle className="pupil" cx="146" cy="164" r="5" />
          <circle className="pupil" cx="168" cy="164" r="5" />
        </g>
        <path className="ink thin" d="M152 183q8 6 16 0" />
      </g>
    </Pal>
  );
}

function SchedulerPal() {
  return (
    <Pal>
      <path className="ink body" d="M158 218V112a26 26 0 0 1 52 0v106z" />
      <circle className="bright" cx="170" cy="166" r="5" />
      <text className="comic solid" x="184" y="124" fontSize="22" textAnchor="middle">
        CPU
      </text>
      <rect className="ink body" x="10" y="134" width="40" height="84" rx="10" />
      <path className="ink thin" d="M19 158h7M34 158h7M26 172h8" />
      <rect className="ink bright" x="58" y="166" width="40" height="52" rx="10" />
      <path className="ink thin dark" d="M67 186h7M82 186h7M74 199h8" />
      <rect className="ink body" x="106" y="150" width="40" height="68" rx="10" />
      <path className="ink thin" d="M115 172h7M130 172h7M122 186h8" />
      <g className="snore comic solid">
        <text x="44" y="118" fontSize="30">z</text>
        <text x="62" y="98" fontSize="40">z</text>
      </g>
    </Pal>
  );
}

function BugPal() {
  return (
    <Pal>
      <path className="ink thin" d="M14 34h60M14 62h38M14 90h50" opacity="0.45" />
      <g className="hop">
        <path className="ink" d="M62 132l-26-14M58 162H28M66 190l-22 24M158 132l26-14M162 162h30M154 190l22 24" />
        <path className="ink" d="M94 92q-8-22-24-26M126 92q8-22 24-26" />
        <ellipse className="ink bright" cx="110" cy="164" rx="54" ry="52" />
        <path className="ink dark" d="M110 130v84" />
        <circle className="pupil" cx="84" cy="170" r="8" />
        <circle className="pupil" cx="136" cy="170" r="8" />
        <circle className="pupil" cx="90" cy="196" r="6" />
        <circle className="pupil" cx="130" cy="196" r="6" />
        <path className="ink body" d="M70 126a40 36 0 0 1 80 0q-40 16-80 0z" />
        <g className="eyes">
          <circle className="paper" cx="95" cy="114" r="10" />
          <circle className="paper" cx="125" cy="114" r="10" />
          <circle className="pupil" cx="97" cy="115" r="5" />
          <circle className="pupil" cx="127" cy="115" r="5" />
        </g>
      </g>
    </Pal>
  );
}

function TalkingPal() {
  return (
    <Pal>
      <path className="ink" d="M78 178q32 44 64 0" />
      <g className="hop">
        <rect className="ink body" x="8" y="120" width="78" height="66" rx="10" />
        <path className="ink" d="M47 186v32M28 218h38" />
        <g className="eyes">
          <circle className="solid" cx="34" cy="146" r="6" />
          <circle className="solid" cx="60" cy="146" r="6" />
        </g>
        <path className="ink thin" d="M38 164q9 8 18 0" />
        <path className="ink bright" d="M22 40h56a10 10 0 0 1 10 10v24a10 10 0 0 1-10 10H54l-12 16V84H22a10 10 0 0 1-10-10V50a10 10 0 0 1 10-10z" />
        <text className="comic pupil" x="50" y="71" fontSize="24" textAnchor="middle">hi!</text>
      </g>
      <g className="hop hop-late">
        <rect className="ink bright" x="134" y="120" width="78" height="66" rx="10" />
        <path className="ink" d="M173 186v32M154 218h38" />
        <g className="eyes">
          <circle className="pupil" cx="160" cy="146" r="6" />
          <circle className="pupil" cx="186" cy="146" r="6" />
        </g>
        <path className="ink thin dark" d="M164 164q9 8 18 0" />
      </g>
    </Pal>
  );
}

function ListPal() {
  return (
    <Pal>
      <g className="hop">
        <path className="ink" d="M88 188v30h-12M132 188v30h12M48 130q-22 2-30 24M172 130q20-4 30-26" />
        <rect className="ink body" x="48" y="40" width="124" height="150" rx="14" />
        <rect className="ink bright" x="82" y="28" width="56" height="24" rx="8" />
        <g className="eyes">
          <circle className="solid" cx="92" cy="80" r="6" />
          <circle className="solid" cx="128" cy="80" r="6" />
        </g>
        <path className="ink thin" d="M101 94q9 8 18 0" />
        <path className="ink" d="M66 126l7 7 13-15M66 160l7 7 13-15" />
        <path className="ink thin" d="M102 128h50M102 162h36" />
      </g>
    </Pal>
  );
}

function MazePal() {
  return (
    <Pal>
      <rect className="ink body" x="14" y="46" width="192" height="172" rx="12" />
      <path className="ink" d="M14 104h62M76 104v40M132 46v62h40M206 150h-66M108 218v-40H52" />
      <g className="hop">
        <circle className="ink bright" cx="106" cy="144" r="26" />
        <g className="eyes">
          <circle className="paper" cx="97" cy="139" r="8" />
          <circle className="paper" cx="115" cy="139" r="8" />
          <circle className="pupil" cx="99" cy="140" r="4" />
          <circle className="pupil" cx="117" cy="140" r="4" />
        </g>
        <path className="ink thin dark" d="M100 154q6 5 12 0" />
      </g>
    </Pal>
  );
}

// Stands in for an app that has no character of its own yet.
export function BoxPal() {
  return (
    <Pal>
      <g className="hop">
        <path className="ink" d="M88 190v28h-12M132 190v28h12" />
        <rect className="ink bright" x="48" y="78" width="124" height="112" rx="14" />
        <path className="ink dark" d="M48 104h124" />
        <g className="eyes">
          <circle className="paper" cx="92" cy="138" r="12" />
          <circle className="paper" cx="128" cy="138" r="12" />
          <circle className="pupil" cx="94" cy="139" r="5" />
          <circle className="pupil" cx="130" cy="139" r="5" />
        </g>
        <path className="ink thin dark" d="M101 162q9 8 18 0" />
      </g>
    </Pal>
  );
}

export const pals = {
  calculator: CalculatorPal,
  'paddle-pals': PaddlePal,
  'tic-tac-toe': TicTacToePal,
  'who-runs-next': SchedulerPal,
  heisenbugs: BugPal,
  'two-programs-talking': TalkingPal,
  'task-list': ListPal,
  maze: MazePal,
};
