import { useState, useEffect } from "react";
import {
  Trash2, Edit3, Check, Plus, ListTodo, Trash, Save, CheckCircle2, Circle, AlertCircle
} from "lucide-react";

export default function App() {
  const [todos, setTodos] = useState(() => {
    const saved = localStorage.getItem("ultimate-todo-v1");
    return saved ? JSON.parse(saved) : [];
  });
  const [input, setInput] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem("ultimate-todo-v1", JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const addTodo = () => {
    const trimmedInput = input.trim();
    if (!trimmedInput) {
      setError("Task cannot be empty!");
      return;
    }
    const isDuplicate = todos.some(t => t.text.toLowerCase() === trimmedInput.toLowerCase());
    if (isDuplicate) {
      setError("Task already exists!");
      return;
    }
    setTodos([{ id: crypto.randomUUID(), text: trimmedInput, completed: false }, ...todos]);
    setInput("");
    setError("");
  };

  const deleteTodo = (id) => {
    // Extra safety: Agar edit ho raha hai toh delete function trigger hi na ho
    if (editingId === id) return;
    setTodos(todos.filter((t) => t.id !== id));
  };

  const handleEditToggle = (todo) => {
    if (todo.completed) return;

    if (editingId === todo.id) {
      // SAVE/UPDATE Mode
      const trimmedEdit = editText.trim();
      if (!trimmedEdit) {
        setError("Edit text cannot be empty!");
        return;
      }
      setTodos(todos.map((t) => (t.id === todo.id ? { ...t, text: trimmedEdit } : t)));
      setEditingId(null);
      setError("");
    } else {
      // EDIT Mode Start
      setEditingId(todo.id);
      setEditText(todo.text);
    }
  };

  const toggleComplete = (id) => {
    setTodos(todos.map((t) => {
      if (t.id === id) {
        if (!t.completed) setEditingId(null);
        return { ...t, completed: !t.completed };
      }
      return t;
    }));
  };

  return (
    <div className="min-h-screen w-full bg-[#050505] flex items-center justify-center p-4 selection:bg-cyan-500/30">

      {/* Background Glows */}
      <div className="fixed top-[-10%] left-[-10%] w-96 h-96 bg-cyan-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-lg backdrop-blur-2xl bg-white/[0.02] border border-white/10 shadow-2xl rounded-[2.5rem] p-8 text-white relative z-10">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl shadow-cyan-500/20 shadow-lg">
              <ListTodo size={26} />
            </div>
            <h1 className="text-2xl font-black">Todo App</h1>
          </div>
          {todos.length > 0 && (
            <button
              disabled={editingId !== null} // All Clear bhi disable rahega jab editing ho rahi ho
              onClick={() => setTodos([])}
              className={`p-2 transition-colors ${editingId !== null ? 'opacity-10 cursor-not-allowed' : 'text-white/20 hover:text-red-400'}`}
            >
              <Trash size={20} />
            </button>
          )}
        </div>

        {/* Input & Error */}
        <div className="mb-8 relative">
          <div className="flex gap-3">
            <input
              value={input}
              onChange={(e) => { setInput(e.target.value); if (error) setError(""); }}
              onKeyDown={(e) => e.key === "Enter" && addTodo()}
              placeholder="Add a task..."
              className={`flex-1 bg-white/[0.04] border rounded-2xl px-6 py-4 outline-none transition-all ${error ? 'border-red-500/50' : 'border-white/10 focus:border-cyan-500/50'}`}
            />
            <button onClick={addTodo} className="bg-cyan-500 hover:bg-cyan-400 text-black p-4 rounded-2xl shadow-lg active:scale-90 transition-all">
              <Plus size={28} strokeWidth={3} />
            </button>
          </div>
          {error && (
            <div className="absolute -top-8 left-2 flex items-center gap-2 text-red-400 text-xs font-bold animate-pulse">
              <AlertCircle size={14} /> {error}
            </div>
          )}
        </div>

        {/* Todo List */}
        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
          {todos.map((todo) => (
            <div
              key={todo.id}
              className={`flex items-center justify-between p-5 rounded-3xl border transition-all duration-300 ${todo.completed ? "bg-black/40 border-white/5 opacity-50" : "bg-white/[0.03] border-white/10"
                }`}
            >
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <button
                  disabled={editingId === todo.id} // Editing ke waqt checkbox disable
                  onClick={() => toggleComplete(todo.id)}
                  className={`transition-all ${todo.completed ? "text-cyan-400" : editingId === todo.id ? "opacity-10" : "text-white/20 hover:text-white/40"}`}
                >
                  {todo.completed ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                </button>

                {editingId === todo.id ? (
                  <input
                    autoFocus
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleEditToggle(todo)}
                    className="bg-transparent border-b-2 border-cyan-500 outline-none w-full text-white text-lg"
                  />
                ) : (
                  <span className={`text-[17px] font-medium truncate ${todo.completed ? "line-through text-white/20" : "text-white/90"}`}>
                    {todo.text}
                  </span>
                )}
              </div>

              <div className="flex gap-2 ml-4">
                {/* Edit / Update Button */}
                <button
                  disabled={todo.completed}
                  onClick={() => handleEditToggle(todo)}
                  className={`p-2.5 rounded-xl transition-all ${todo.completed ? "opacity-10 cursor-not-allowed" : editingId === todo.id ? "bg-green-500/20 text-green-400" : "text-white/20 hover:text-cyan-400"}`}
                >
                  {editingId === todo.id ? <Save size={20} /> : <Edit3 size={20} />}
                </button>

                {/* DELETE BUTTON - Disabled during edit */}
                <button
                  disabled={editingId === todo.id}
                  onClick={() => deleteTodo(todo.id)}
                  className={`p-2.5 transition-all rounded-xl ${editingId === todo.id
                      ? "opacity-10 cursor-not-allowed"
                      : "text-white/20 hover:text-red-400 hover:bg-red-400/10"
                    }`}
                  title={editingId === todo.id ? "Update before deleting" : "Delete Task"}
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Footer info */}
        {todos.length > 0 && (
          <div className="mt-8 pt-6 border-t border-white/5 flex justify-between items-center text-[10px] text-white/20 font-black uppercase tracking-widest">
            <span>{todos.filter(t => !t.completed).length} Tasks Left</span>
            <span>Todo list</span>
          </div>
        )}
      </div>
    </div>
  );
}