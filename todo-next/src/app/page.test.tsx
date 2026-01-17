import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import Home from "./page";

describe("Todo App", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (localStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue(null);
  });

  describe("初期表示", () => {
    it("タイトルが表示される", () => {
      render(<Home />);
      expect(screen.getByText("Todo App")).toBeInTheDocument();
    });

    it("入力フォームが表示される", () => {
      render(<Home />);
      expect(
        screen.getByPlaceholderText("新しいタスクを入力...")
      ).toBeInTheDocument();
    });

    it("追加ボタンが表示される", () => {
      render(<Home />);
      expect(screen.getByText("追加")).toBeInTheDocument();
    });

    it("タスク件数が0件で表示される", () => {
      render(<Home />);
      expect(screen.getByText("0 件のタスク")).toBeInTheDocument();
    });
  });

  describe("タスクの追加", () => {
    it("入力してボタンクリックでタスクが追加される", () => {
      render(<Home />);
      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByText("追加");

      fireEvent.change(input, { target: { value: "テストタスク" } });
      fireEvent.click(addButton);

      expect(screen.getByText("テストタスク")).toBeInTheDocument();
      expect(screen.getByText("1 件のタスク")).toBeInTheDocument();
    });

    it("Enterキーでタスクが追加される", () => {
      render(<Home />);
      const input = screen.getByPlaceholderText("新しいタスクを入力...");

      fireEvent.change(input, { target: { value: "Enterで追加" } });
      fireEvent.keyDown(input, { key: "Enter" });

      expect(screen.getByText("Enterで追加")).toBeInTheDocument();
    });

    it("空白のみの入力では追加されない", () => {
      render(<Home />);
      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByText("追加");

      fireEvent.change(input, { target: { value: "   " } });
      fireEvent.click(addButton);

      expect(screen.getByText("0 件のタスク")).toBeInTheDocument();
    });

    it("タスク追加後に入力欄がクリアされる", () => {
      render(<Home />);
      const input = screen.getByPlaceholderText(
        "新しいタスクを入力..."
      ) as HTMLInputElement;
      const addButton = screen.getByText("追加");

      fireEvent.change(input, { target: { value: "テストタスク" } });
      fireEvent.click(addButton);

      expect(input.value).toBe("");
    });
  });

  describe("タスクの完了/未完了", () => {
    it("チェックボックスをクリックで完了状態が切り替わる", () => {
      render(<Home />);
      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByText("追加");

      fireEvent.change(input, { target: { value: "完了テスト" } });
      fireEvent.click(addButton);

      const checkbox = screen.getByRole("checkbox");
      expect(checkbox).not.toBeChecked();

      fireEvent.click(checkbox);
      expect(checkbox).toBeChecked();

      fireEvent.click(checkbox);
      expect(checkbox).not.toBeChecked();
    });

    it("完了したタスクに取り消し線が表示される", () => {
      render(<Home />);
      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByText("追加");

      fireEvent.change(input, { target: { value: "完了テスト" } });
      fireEvent.click(addButton);

      const checkbox = screen.getByRole("checkbox");
      fireEvent.click(checkbox);

      const taskText = screen.getByText("完了テスト");
      expect(taskText).toHaveClass("line-through");
    });
  });

  describe("タスクの削除", () => {
    it("削除ボタンクリックでタスクが削除される", () => {
      render(<Home />);
      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByText("追加");

      fireEvent.change(input, { target: { value: "削除テスト" } });
      fireEvent.click(addButton);

      expect(screen.getByText("削除テスト")).toBeInTheDocument();
      expect(screen.getByText("1 件のタスク")).toBeInTheDocument();

      const deleteButton = screen.getByText("削除");
      fireEvent.click(deleteButton);

      expect(screen.queryByText("削除テスト")).not.toBeInTheDocument();
      expect(screen.getByText("0 件のタスク")).toBeInTheDocument();
    });
  });

  describe("複数タスクの操作", () => {
    it("複数のタスクを追加できる", () => {
      render(<Home />);
      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByText("追加");

      fireEvent.change(input, { target: { value: "タスク1" } });
      fireEvent.click(addButton);
      fireEvent.change(input, { target: { value: "タスク2" } });
      fireEvent.click(addButton);
      fireEvent.change(input, { target: { value: "タスク3" } });
      fireEvent.click(addButton);

      expect(screen.getByText("タスク1")).toBeInTheDocument();
      expect(screen.getByText("タスク2")).toBeInTheDocument();
      expect(screen.getByText("タスク3")).toBeInTheDocument();
      expect(screen.getByText("3 件のタスク")).toBeInTheDocument();
    });
  });

  describe("localStorage連携", () => {
    it("タスク追加時にlocalStorageに保存される", () => {
      render(<Home />);
      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByText("追加");

      fireEvent.change(input, { target: { value: "保存テスト" } });
      fireEvent.click(addButton);

      expect(localStorage.setItem).toHaveBeenCalled();
    });

    it("初期化時にlocalStorageから読み込む", () => {
      const savedTodos = JSON.stringify([
        { id: 1, text: "保存されたタスク", completed: false },
      ]);
      (localStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue(
        savedTodos
      );

      render(<Home />);

      expect(localStorage.getItem).toHaveBeenCalledWith("todos");
      expect(screen.getByText("保存されたタスク")).toBeInTheDocument();
    });
  });
});
