"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="block detail">
      <h1>Couldn’t load this page</h1>
      <button onClick={reset}>Try again</button>
      <a href="/">Home</a>
    </div>
  );
}
