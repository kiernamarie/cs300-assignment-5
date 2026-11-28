import React from "react";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router";
import { beforeEach, afterEach, test, expect, vi } from "vitest";
import App from "./App.jsx";

const books = [
  {
    id: "robot-garden",
    title: "Robot Garden",
    creator: "Mina Reed",
    category: "Science fiction",
    minutes: 120,
    description: "A story about robots."
  }
];

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    ok: true,
    json: async () => books
  }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderApp(path) {
  window.history.replaceState({}, "", path);

  return render(
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
}

test("renders a main landmark", async () => {
  renderApp("/books");
  expect(screen.getByRole("main")).toBeInTheDocument();
  await screen.findByText("Robot Garden");
});

test("displays books after loading", async () => {
  renderApp("/books");
  expect(await screen.findByText("Robot Garden")).toBeInTheDocument();
});

test("displays matching search results", async () => {
  renderApp("/search?q=robot");
  expect(await screen.findByText("Robot Garden")).toBeInTheDocument();
});

test("displays an empty search state", async () => {
  renderApp("/search?q=zzzzz");
  expect(
    await screen.findByText("No matching books found.")
  ).toBeInTheDocument();
});

test("displays individual book details", async () => {
  renderApp("/books/robot-garden");
  expect(
    await screen.findByText("Author: Mina Reed")
  ).toBeInTheDocument();
});

test("displays an error when fetching fails", async () => {
  fetch.mockRejectedValueOnce(new Error("Network error"));
  renderApp("/books");
  expect(await screen.findByRole("alert")).toBeInTheDocument();
});

test("displays a not-found page", () => {
  renderApp("/invalid");
  expect(screen.getByText("Page not found")).toBeInTheDocument();
});
