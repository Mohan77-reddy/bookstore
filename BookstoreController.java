package com.example.bookstore.controller;

import com.example.bookstore.model.Book;
import com.example.bookstore.model.CartItem;
import com.example.bookstore.repository.BookRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*", allowedHeaders = "*", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.DELETE, RequestMethod.OPTIONS})
public class BookstoreController {

    private final BookRepository bookRepository;
    // In-memory active global cart stored as a map of BookID -> CartItem
    private final Map<Long, CartItem> cart = new ConcurrentHashMap<>();

    public BookstoreController(BookRepository bookRepository) {
        this.bookRepository = bookRepository;
    }

    // GET /api/books -> Fetch all books (JSON array)
    @GetMapping("/books")
    public List<Book> getAllBooks() {
        return bookRepository.findAll();
    }

    // GET /api/books/{id} -> Fetch details for a specific book
    @GetMapping("/books/{id}")
    public ResponseEntity<Book> getBookById(@PathVariable Long id) {
        return bookRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // POST /api/cart -> Add a book to the active global cart array
    @PostMapping("/cart")
    public ResponseEntity<?> addToCart(@RequestBody Map<String, Object> payload) {
        try {
            Long bookId = null;
            if (payload.containsKey("bookId")) {
                bookId = Long.valueOf(payload.get("bookId").toString());
            } else if (payload.containsKey("id")) {
                bookId = Long.valueOf(payload.get("id").toString());
            }

            if (bookId == null) {
                return ResponseEntity.badRequest().body(Collections.singletonMap("error", "Book ID is required"));
            }

            Optional<Book> bookOpt = bookRepository.findById(bookId);
            if (bookOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Collections.singletonMap("error", "Book not found with ID: " + bookId));
            }

            Book book = bookOpt.get();
            cart.compute(bookId, (id, item) -> {
                if (item == null) {
                    return new CartItem(book, 1);
                } else {
                    item.incrementQuantity();
                    return item;
                }
            });

            return ResponseEntity.ok(new ArrayList<>(cart.values()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Collections.singletonMap("error", "Invalid request payload: " + e.getMessage()));
        }
    }

    // GET /api/cart -> Retrieve current items in the cart
    @GetMapping("/cart")
    public List<CartItem> getCartItems() {
        return new ArrayList<>(cart.values());
    }

    // DELETE /api/cart/{id} -> Remove an item from the cart registry
    @DeleteMapping("/cart/{id}")
    public ResponseEntity<?> removeFromCart(@PathVariable Long id) {
        if (!cart.containsKey(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Collections.singletonMap("error", "Item not found in cart"));
        }
        
        cart.remove(id);
        return ResponseEntity.ok(new ArrayList<>(cart.values()));
    }

    // POST /api/checkout -> Clear the cart array and return a success confirmation message JSON object
    @PostMapping("/checkout")
    public ResponseEntity<Map<String, String>> checkout() {
        cart.clear();
        Map<String, String> response = new HashMap<>();
        response.put("message", "Order confirmed successfully! Your cart has been reset.");
        response.put("status", "success");
        return ResponseEntity.ok(response);
    }
}
