package com.example.bookstore.repository;

import com.example.bookstore.model.Book;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Repository
public class BookRepository {
    private final List<Book> books = new ArrayList<>();

    public BookRepository() {
        // Initialize mock data
        books.add(new Book(1L, "The Midnight Library", "Matt Haig", 14.99, 
            "Between life and death there is a library, and within that library, the shelves go on forever. Every book provides a chance to try another life you could have lived. A dazzling novel about all the choices that go into a life well lived."));
        
        books.add(new Book(2L, "Atomic Habits", "James Clear", 16.20, 
            "An easy and proven way to build good habits and break bad ones. No matter your goals, Atomic Habits offers a proven framework for improving—every day. James Clear reveals practical strategies to form good habits, break bad ones, and master the tiny behaviors that lead to remarkable results."));
        
        books.add(new Book(3L, "Educated", "Tara Westover", 12.50, 
            "An unforgettable memoir about a young girl who, kept out of school, leaves her survivalist family and goes on to earn a PhD from Cambridge University. A beautiful, inspiring story of self-invention, family loyalty, and the power of education."));
        
        books.add(new Book(4L, "Project Hail Mary", "Andy Weir", 18.99, 
            "A lone astronaut must save the earth from an extinction-level event in this science fiction thriller from the author of The Martian. Ryland Grace is the sole survivor on a desperate, last-chance mission—and if he fails, humanity and the earth itself will perish."));
    }

    public List<Book> findAll() {
        return new ArrayList<>(books);
    }

    public Optional<Book> findById(Long id) {
        return books.stream()
                .filter(book -> book.getId().equals(id))
                .findFirst();
    }
}
