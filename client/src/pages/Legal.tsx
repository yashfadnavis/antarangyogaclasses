export default function Legal({ kind }: { kind: 'privacy' | 'terms' }) {
  return <div style={{ padding: '10rem 2rem' }}>{kind}</div>;
}
