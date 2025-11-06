const express = require("express");
const fs = require("fs");
const app = express();
const PORT = 3000;

app.use(express.json());

// Helper: Read DB
const readDB = () => {
  return JSON.parse(fs.readFileSync("db.json", "utf8"));
};

// Helper: Write DB
const writeDB = (data) => {
  fs.writeFileSync("db.json", JSON.stringify(data, null, 2));
};

// ✅ GET ALL BOOKS
app.get("/books", (req, res) => {
  const db = readDB();
  res.status(200).json(db.books);
});

// ✅ GET BOOK BY ID
app.get("/books/:id", (req, res) => {
  const db = readDB();
  const book = db.books.find((b) => b.id === parseInt(req.params.id));

  if (!book) return res.status(404).json({ message: "Book not found" });

  res.status(200).json(book);
});

// ✅ POST - ADD NEW BOOK
app.post("/books", (req, res) => {
  const { title, author, year } = req.body;

  if (!title || !author || !year) {
    return res.status(400).json({ message: "Invalid data" });
  }

  const db = readDB();
  const newId = db.books.length > 0 ? db.books[db.books.length - 1].id + 1 : 1;

  const newBook = { id: newId, title, author, year };
  db.books.push(newBook);
  writeDB(db);

  res.status(201).json(newBook);
});

// ✅ PUT - UPDATE BOOK
app.put("/books/:id", (req, res) => {
  const db = readDB();
  const index = db.books.findIndex((b) => b.id === parseInt(req.params.id));

  if (index === -1) {
    return res.status(404).json({ message: "Book not found" });
  }

  db.books[index] = { ...db.books[index], ...req.body };
  writeDB(db);

  res.status(200).json(db.books[index]);
});

// ✅ DELETE BOOK
app.delete("/books/:id", (req, res) => {
  const db = readDB();
  const index = db.books.findIndex((b) => b.id === parseInt(req.params.id));

  if (index === -1) {
    return res.status(404).json({ message: "Book not found" });
  }

  const deleted = db.books.splice(index, 1);
  writeDB(db);

  res.status(200).json({ message: "Book deleted", deleted });
});

// ✅ DYNAMIC ROUTE: FILTER BY AUTHOR (case-insensitive)
app.get("/books/author/:authorName", (req, res) => {
  const db = readDB();
  const name = req.params.authorName.toLowerCase();

  const result = db.books.filter((b) =>
    b.author.toLowerCase() === name
  );

  if (result.length === 0) {
    return res.status(404).json({
      success: false,
      message: "No books found for this author",
    });
  }

  res.status(200).json(result);
});

// ✅ FILTER BY YEAR
app.get("/books/year/:year", (req, res) => {
  const db = readDB();
  const year = parseInt(req.params.year);

  const result = db.books.filter((b) => b.year === year);

  if (result.length === 0) {
    return res.status(404).json({
      success: false,
      message: "No books found for this year",
    });
  }

  res.status(200).json(result);
});

// ✅ SEARCH BY KEYWORD (title or author, case-insensitive)
app.get("/books/search/:keyword", (req, res) => {
  const db = readDB();
  const keyword = req.params.keyword.toLowerCase();

  const result = db.books.filter(
    (b) => b.title.toLowerCase().includes(keyword) ||
           b.author.toLowerCase().includes(keyword)
  );

  if (result.length === 0) {
    return res.status(404).json({ message: "No matching books found" });
  }

  res.status(200).json(result);
});

// ✅ OPTIONAL BONUS: MULTIPLE FILTERS (author + year)
app.get("/books/filter", (req, res) => {
  const db = readDB();
  let result = db.books;

  if (req.query.author) {
    result = result.filter(
      (b) => b.author.toLowerCase() === req.query.author.toLowerCase()
    );
  }

  if (req.query.year) {
    result = result.filter((b) => b.year === parseInt(req.query.year));
  }

  if (result.length === 0)
    return res.status(404).json({ message: "No books match given filters" });

  res.status(200).json(result);
});

// ✅ START SERVER
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
