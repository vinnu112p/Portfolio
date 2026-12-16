import { useState } from 'react';
import { ArrowLeft, CircleDashed, Dices, Eye, Hand, HandFist, RotateCcw, Scissors } from 'lucide-react';
import { ByteCharacter } from './ByteCharacter';
import { CatchByte, DontBlink } from './ByteReflex';
import { PerfectCircle } from './PerfectCircle';
import './ByteGames.css';

const games = {
  catch: { name: 'Catch Byte', icon: ByteCharacter, component: CatchByte },
  blink: { name: 'Don’t Blink', icon: Eye, component: DontBlink },
  circle: { name: 'Perfect Circle', icon: CircleDashed, component: PerfectCircle },
  rps: { name: 'Rock Paper Scissors', icon: Scissors, component: RockPaperScissors },
  guess: { name: 'Guess the Number', icon: Dices, component: GuessNumber },
};
export type Game = keyof typeof games;
export type ByteMode = 'ask' | 'play' | Game;

const randomIndex = (length: number) => Math.floor(Math.random() * length);

const moves = [
  { label: 'Rock', icon: HandFist },
  { label: 'Paper', icon: Hand },
  { label: 'Scissors', icon: Scissors },
];

function RockPaperScissors() {
  const [score, setScore] = useState({ you: 0, byte: 0 });
  const [round, setRound] = useState('');
  const finished = score.you === 2 || score.byte === 2;

  function play(choice: number) {
    const opponent = randomIndex(moves.length);
    const win = (choice - opponent + moves.length) % moves.length === 1;
    const outcome = choice === opponent ? 'Draw.' : win ? 'Your point.' : 'My point.';
    setRound('You picked ' + moves[choice].label.toLowerCase() + ', I picked ' + moves[opponent].label.toLowerCase() + '. ' + outcome);
    if (choice !== opponent) setScore({ you: score.you + Number(win), byte: score.byte + Number(!win) });
  }

  return <>
    <div className="byte-game-status" role="status" data-won={score.you === 2}>
      <div className="byte-score">You <strong>{score.you}</strong><span>vs</span><strong>{score.byte}</strong> Byte</div>
      <p>{round || 'Pick a move. First to two wins.'} {finished && (score.you === 2 ? 'You win the match.' : 'I win the match.')}</p>
    </div>
    <div className="byte-keys">
      {moves.map(({ label, icon: Icon }, index) =>
        <button type="button" key={label} disabled={finished} onClick={() => play(index)}>
          <Icon size={25} aria-hidden="true" />{label}
        </button>)}
    </div>
    {finished && <Replay onClick={() => { setScore({ you: 0, byte: 0 }); setRound(''); }} />}
  </>;
}

const newNumber = () => 1 + randomIndex(10);

function GuessNumber() {
  const [secret, setSecret] = useState(newNumber);
  const [guesses, setGuesses] = useState<number[]>([]);
  const last = guesses.at(-1);
  const won = last === secret;
  const finished = won || guesses.length >= 2;
  const message = won ? 'You got it in ' + guesses.length + (guesses.length === 1 ? ' try.' : ' tries.') :
    finished ? 'Out of guesses. My number was ' + secret + '.' :
    !last ? 'I picked a number from 1 to 10. You have two tries.' :
    (last < secret ? 'Higher than ' : 'Lower than ') + last + '. One try left.';

  return <>
    <div className="byte-game-status" role="status" data-won={won}>
      <div className="byte-score"><strong>{finished ? secret : '?'}</strong></div>
      <p>{message}</p>
    </div>
    <div className="byte-keys byte-numbers">
      {Array.from({ length: 10 }, (_, i) => {
        const n = i + 1;
        const eliminated = guesses.some(g => g < secret ? n <= g : n >= g);
        return <button key={n} type="button" disabled={finished || eliminated} data-answer={finished && n === secret}
          onClick={() => setGuesses([...guesses, n])}>{n}</button>;
      })}
    </div>
    {finished && <Replay onClick={() => { setSecret(newNumber()); setGuesses([]); }} />}
  </>;
}

function Replay({ onClick }: { onClick: () => void }) {
  return <button type="button" autoFocus className="byte-replay" onClick={onClick}><RotateCcw size={16} aria-hidden="true" /> Play again</button>;
}

export function ByteGames({ mode, select }: { mode: Exclude<ByteMode, 'ask'>; select: (value: ByteMode) => void }) {
  if (mode === 'play') return <div className="byte-picker" role="group" aria-label="Choose a game">
    {(Object.keys(games) as Game[]).map(id => {
      const { name, icon: Icon } = games[id];
      return <button type="button" key={id} onClick={() => select(id)}>
        <span className="byte-game-icon"><Icon aria-hidden="true" size={26} strokeWidth={1.75} /></span>
        {name}
      </button>;
    })}
  </div>;

  const SelectedGame = games[mode].component;
  return <section className="byte-game" aria-label={games[mode].name}>
    <div className="byte-game-heading">
      <button type="button" autoFocus aria-label="Back to games" onClick={() => select('play')}><ArrowLeft size={18} /></button>
      <h3>{games[mode].name}</h3>
    </div>
    <SelectedGame />
  </section>;
}
