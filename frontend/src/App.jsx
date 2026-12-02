import { useEffect, useState } from "react";

export default function App() {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/notes");
    if (!res.ok) throw new Error(String(res.status));
    setNotes(await res.json());
  }

  useEffect(() => {
    load().catch(() => setError("cannot load notes"));
  }, []);

  async function add(event) {
    event.preventDefault();
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setText("");
      setError("");
      await load();
    } catch {
      setError("cannot save note");
    }
  }

  return (
    <main>
      <h1>Notes</h1>
      <form onSubmit={add}>
        <input value={text} onChange={(event) => setText(event.target.value)} />
        <button type="submit">Add</button>
      </form>
      {error && <p>{error}</p>}
      <ul>
        {notes.map((note) => (
          <li key={note.id}>{note.text}</li>
        ))}
      </ul>
    </main>
  );
}
