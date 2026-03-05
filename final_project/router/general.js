const express = require('express');
const axios = require('axios');
const public_users = express.Router();
const books = require("./booksdb.js");
const { isValid, users } = require("./auth_users.js");

// Register
public_users.post("/register", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }
  if (isValid(username)) {
    return res.status(409).json({ message: "Customer with same username already exists!" });
  }
  users.push({ username, password });
  return res.status(200).json({ message: "User successfully registered. Now you can login" });
});

// Get all books - async/await
public_users.get('/', async (req, res) => {
  try {
    return res.status(200).json(books);
  } catch (err) {
    return res.status(500).json({ message: "Error retrieving books." });
  }
});

// Get by ISBN - async/await
public_users.get('/isbn/:isbn', async (req, res) => {
  try {
    const isbn = req.params.isbn;
    const book = books[isbn];
    if (!book) {
      return res.status(404).json({ message: "Book not found for ISBN: " + isbn });
    }
    return res.status(200).json(book);
  } catch (err) {
    return res.status(500).json({ message: "Error retrieving book." });
  }
});

// Get by Author - promise callback with error handling
public_users.get('/author/:author', (req, res) => {
  const author = req.params.author;

  new Promise((resolve, reject) => {
    const result = {};
    Object.keys(books).forEach(key => {
      if (books[key].author.toLowerCase() === author.toLowerCase()) {
        result[key] = books[key];
      }
    });
    if (Object.keys(result).length > 0) {
      resolve(result);
    } else {
      reject(new Error("No books found for author: " + author));
    }
  })
  .then(result => res.status(200).json(result))
  .catch(err => res.status(404).json({ message: err.message }));
});

// Get by Title - promise callback with error handling
public_users.get('/title/:title', (req, res) => {
  const title = req.params.title;

  new Promise((resolve, reject) => {
    const result = {};
    Object.keys(books).forEach(key => {
      if (books[key].title.toLowerCase() === title.toLowerCase()) {
        result[key] = books[key];
      }
    });
    if (Object.keys(result).length > 0) {
      resolve(result);
    } else {
      reject(new Error("No books found for title: " + title));
    }
  })
  .then(result => res.status(200).json(result))
  .catch(err => res.status(404).json({ message: err.message }));
});

// Get book review
public_users.get('/review/:isbn', (req, res) => {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if (!book) {
    return res.status(404).json({ message: "Book not found." });
  }
  const reviews = book.reviews;
  if (!reviews || Object.keys(reviews).length === 0) {
    return res.status(200).json({ message: "No reviews found for this book" });
  }
  return res.status(200).json(reviews);
});

module.exports.general = public_users;
