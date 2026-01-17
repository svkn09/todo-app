"use client";

import { useState, useEffect } from "react";

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    const savedTodos = localStorage.getItem("todos");
    if (savedTodos) {
      setTodos(JSON.parse(savedTodos));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    if (inputValue.trim() === "") return;
    const newTodo: Todo = {
      id: Date.now(),
      text: inputValue.trim(),
      completed: false,
    };
    setTodos([...todos, newTodo]);
    setInputValue("");
  };

  const toggleTodo = (id: number) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id: number) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      addTodo();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-pink-400 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl shadow-2xl overflow-hidden">
        {/* ヘッダー */}
        <div className="bg-[#5b7fc4] py-6">
          <h1 className="text-3xl font-bold text-center text-white">
            Todo App
          </h1>
        </div>

        {/* メインコンテンツ */}
        <div className="bg-white p-6">
          {/* 入力フォーム */}
          <div className="flex gap-3 mb-6">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="新しいタスクを入力..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-md text-gray-700 focus:outline-none focus:border-blue-400"
            />
            <button
              onClick={addTodo}
              className="px-6 py-3 bg-[#5b7fc4] hover:bg-[#4a6db3] text-white font-medium rounded-md transition-colors"
            >
              追加
            </button>
          </div>

          {/* TODOリスト */}
          <div className="space-y-3">
            {todos.map((todo) => (
              <div
                key={todo.id}
                className="flex items-center gap-3 py-2 group"
              >
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => toggleTodo(todo.id)}
                  className="w-5 h-5 border-2 border-gray-300 rounded cursor-pointer"
                />
                <span
                  className={`flex-1 text-gray-700 ${
                    todo.completed ? "line-through text-gray-400" : ""
                  }`}
                >
                  {todo.text}
                </span>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 transition-opacity text-sm"
                >
                  削除
                </button>
              </div>
            ))}
          </div>

          {/* フッター */}
          <div className="mt-6 text-center text-[#5b7fc4] text-sm">
            {todos.length} 件のタスク
          </div>
        </div>
      </div>
    </div>
  );
}
