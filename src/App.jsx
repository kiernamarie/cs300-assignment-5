import { useState, useEffect } from "react";
import {
  Routes,
  Route,
  NavLink,
  Navigate,
  Link,
  useParams,
  useSearchParams
} from "react-router";
import "./styles.css";

function useBooks(requestKey) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    fetch(`${import.meta.env.BASE_URL}data/books.json`, {
      signal: controller.signal
    })
      .then(response => {
        if (!response.ok) {
          throw new Error("Unable to load books.");
        }
        return response.json();
      })
      .then(data => {
        if (!controller.signal.aborted) {
          setBooks(data);
          setLoading(false);
        }
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          setError(error.message);
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [requestKey, attempt]);

  return {
    books,
    loading,
    error,
    retry: () => setAttempt(a => a + 1)
  };
}

function RequestError({ error, retry }) {
  return (
    <div role="alert">
      <p>{error}</p>
      <button onClick={retry}>Retry</button>
    </div>
  );
}

function BookList({ books }) {
  return (
    <ul className="book-list">
      {books.map(book => (
        <li key={book.id} className="book-card">
          <h2>
            <Link to={`/books/${book.id}`}>
              {book.title || "Untitled book"}
            </Link>
          </h2>
          <p>{book.creator || "Unknown author"}</p>
          <p>{book.category || "Uncategorized"}</p>
        </li>
      ))}
    </ul>
  );
}

function Books() {
  const { books, loading, error, retry } = useBooks("browse");
useEffect(() => {
  document.title = "Browse Books | Book Catalog";
}, []);
  return (
    <>
      <h1>Browse Books</h1>
      <p>Explore our collection of fictional books.</p>

      {loading ? (
        <p role="status">Loading books...</p>
      ) : error ? (
        <RequestError error={error} retry={retry} />
      ) : books.length === 0 ? (
        <p role="status">No books available.</p>
      ) : (
        <BookList books={books} />
      )}
    </>
  );
}

function Search() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "";
  const { books, loading, error, retry } = useBooks("search");
  useEffect(() => {
  document.title = "Search Books | Book Catalog";
}, []);

  const results = books.filter(book =>
    `${book.title || ""} ${book.creator || ""} ${book.category || ""}`
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  );

  return (
    <>
      <h1>Search Books</h1>

      <label htmlFor="search">Search the catalog</label>

      <input
        id="search"
        type="search"
        value={query}
        placeholder="Search by title or author"
        onChange={event => {
          const value = event.target.value;
          setParams(value ? { q: value } : {});
        }}
      />

      {loading ? (
        <p role="status">Loading books...</p>
      ) : error ? (
        <RequestError error={error} retry={retry} />
      ) : results.length === 0 ? (
        <p role="status">No matching books found.</p>
      ) : (
        <>
          <p role="status">{results.length} books found.</p>
          <BookList books={results} />
        </>
      )}
    </>
  );
}

function BookDetails() {
  const { id } = useParams();
  const { books, loading, error, retry } = useBooks(id);

  const book = books.find(item => item.id === id);
useEffect(() => {
  document.title = book
    ? `${book.title} | Book Catalog`
    : "Book Details | Book Catalog";
}, [book]);
  if (loading) {
    return <p role="status">Loading book details...</p>;
  }

  if (error) {
    return <RequestError error={error} retry={retry} />;
  }

  if (!book) {
    return (
      <>
        <h1>Book not found</h1>
        <p>This book does not exist in the catalog.</p>
        <Link to="/books">Back to books</Link>
      </>
    );
  }

  return (
    <article className="book-details">
      <h1>{book.title || "Untitled book"}</h1>
      <p>Author: {book.creator || "Unknown author"}</p>
      <p>Category: {book.category || "Not available"}</p>
      <p>
        Reading time:{" "}
        {book.minutes != null
          ? `${book.minutes} minutes`
          : "Unknown"}
      </p>
      <p>{book.description || "No description available."}</p>
      <Link to="/books">Back to books</Link>
    </article>
  );
}

function NotFound() {
  return (
    <>
      <h1>Page not found</h1>
      <p>The page you requested does not exist.</p>
      <Link to="/books">Back to books</Link>
    </>
  );
}

export default function App() {
  return (
    <>
      <header>
        <h2>Book Catalog</h2>
        <nav aria-label="Main navigation">
          <NavLink to="/books">Browse Books</NavLink>
          {" | "}
          <NavLink to="/search">Search Books</NavLink>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Navigate to="/books" replace />} />
          <Route path="/books" element={<Books />} />
          <Route path="/search" element={<Search />} />
          <Route path="/books/:id" element={<BookDetails />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer>
        <p>Book Catalog | CS 300 Assignment 5</p>
      </footer>
    </>
  );
}
