import { Fragment } from 'react';

// متن ساده با **پررنگ** و خط‌های «- » برای لیست؛ بدون HTML خام تا امن بماند
const inline = (s: string) =>
  s.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>));

export default function Rich({ text }: { text: string }) {
  return (
    <>
      {text.trim().split(/\n{2,}/).map((block, i) => {
        const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
        const bullets = lines.filter((l) => l.startsWith('- '));
        if (bullets.length === lines.length) {
          return <ul key={i}>{bullets.map((l, k) => <li key={k}>{inline(l.slice(2))}</li>)}</ul>;
        }
        return <p key={i}>{lines.map((l, k) => <Fragment key={k}>{k > 0 && <br />}{inline(l.startsWith('- ') ? '• ' + l.slice(2) : l)}</Fragment>)}</p>;
      })}
    </>
  );
}
