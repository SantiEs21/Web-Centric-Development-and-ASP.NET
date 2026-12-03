using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TodoApi.Data;
using TodoApi.DTOs;
using TodoApi.Models;

namespace TodoApi.Controllers;

[ApiController]
[Route("api/books")]
public class BooksController : ControllerBase
{
    private readonly LibraryContext cntxt;

    public BooksController(LibraryContext context)
    {
        cntxt = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetBooks()
    {
        var books = await cntxt.Books
            .AsNoTracking()
            .Select(b => new
            {
                b.book_id,
                b.title,
                b.isbn,
                b.publication_year,
                author = new
                {
                    b.Author.author_id,
                    b.Author.name
                },
                categories = b.Categories.Select(c => new
                {
                    c.category_id,
                    c.name
                }).ToList(),
                total_copies = b.Copies.Count,
                available_copies = b.Copies.Count(
                    c => c.status == "available"
                )
            })
            .ToListAsync();

        return Ok(books);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetBookById(int id)
    {
        var book = await cntxt.Books
            .AsNoTracking()
            .Where(b => b.book_id == id)
            .Select(b => new
            {
                b.book_id,
                b.title,
                b.isbn,
                b.publication_year,
                author = new
                {
                    b.Author.author_id,
                    b.Author.name
                },
                categories = b.Categories.Select(c => new
                {
                    c.category_id,
                    c.name
                }).ToList(),
                total_copies = b.Copies.Count,
                available_copies = b.Copies.Count(
                    c => c.status == "available"
                )
            })
            .FirstOrDefaultAsync();

        if (book == null)
        {
            return NotFound();
        }

        return Ok(book);
    }

    [HttpPost]
    public async Task<IActionResult> CreateBook(CreateBookDto dto)
    {
        var authorExists = await cntxt.Authors
            .AnyAsync(a => a.author_id == dto.author_id);

        if (!authorExists)
        {
            return BadRequest("Author does not exist.");
        }

        var book = new Book
        {
            author_id = dto.author_id,
            title = dto.title,
            isbn = dto.isbn,
            publication_year = dto.publication_year
        };

        cntxt.Books.Add(book);
        await cntxt.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetBookById),
            new { id = book.book_id },
            new { book.book_id, book.title }
        );
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateBook(int id, UpdateBookDto dto)
    {
        var book = await cntxt.Books.FirstOrDefaultAsync(b => b.book_id == id);

        if (book == null)
        {
            return NotFound("Book does not exist.");
        }

        var authorExists = await cntxt.Authors.AnyAsync(a => a.author_id == dto.author_id);

        if (!authorExists)
        {
            return BadRequest("Author does not exist.");
        }

        book.author_id = dto.author_id;
        book.title = dto.title;
        book.isbn = dto.isbn;
        book.publication_year = dto.publication_year;

        await cntxt.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteBook(int id)
    {
        var book = await cntxt.Books.FirstOrDefaultAsync(b => b.book_id == id);

        if (book == null)
        {
            return NotFound("Book does not exist.");
        }

        var hasCopies = await cntxt.BookCopies.AnyAsync(c => c.book_id == id);

        if (hasCopies)
        {
            return Conflict("Cannot delete a book with registered copies.");
        }

        cntxt.Books.Remove(book);
        await cntxt.SaveChangesAsync();

        return NoContent();
    }

    [HttpGet("{id}/categories")]
    public async Task<IActionResult> GetBookCategories(int id)
    {
        var book = await cntxt.Books
            .AsNoTracking()
            .Where(b => b.book_id == id)
            .Select(b => new
            {
                b.book_id,
                b.title,
                categories = b.Categories.Select(c => new
                {
                    c.category_id,
                    c.name
                }).ToList()
            })
            .FirstOrDefaultAsync();

        if (book == null)
        {
            return NotFound("Book does not exist.");
        }

        return Ok(book);
    }

    [HttpPost("{id}/categories/{categoryId}")]
    public async Task<IActionResult> AddCategoryToBook(int id, int categoryId)
    {
        var book = await cntxt.Books.Include(b => b.Categories).FirstOrDefaultAsync(b => b.book_id == id);

        if (book == null)
        {
            return NotFound("Book does not exist.");
        }

        var category = await cntxt.Categories.FirstOrDefaultAsync(c => c.category_id == categoryId);

        if (category == null)
        {
            return NotFound("Category does not exist.");
        }

        if (book.Categories.Any(c => c.category_id == categoryId))
        {
            return Conflict("Book already belongs to this category.");
        }

        book.Categories.Add(category);

        await cntxt.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id}/categories/{categoryId}")]
    public async Task<IActionResult> RemoveCategoryFromBook(int id, int categoryId)
    {
        var book = await cntxt.Books.Include(b => b.Categories).FirstOrDefaultAsync(b => b.book_id == id);

        if (book == null)
        {
            return NotFound("Book does not exist.");
        }

        var category = book.Categories.FirstOrDefault(c => c.category_id == categoryId);

        if (category == null)
        {
            return NotFound("Category is not associated with this book.");
        }

        book.Categories.Remove(category);

        await cntxt.SaveChangesAsync();

        return NoContent();
    }
    [HttpGet("{id}/copies")]
    public async Task<IActionResult> GetBookCopies(int id)
    {
        var book = await cntxt.Books.AsNoTracking()
            .Where(b => b.book_id == id)
            .Select(b => new
            {
                b.book_id,
                b.title,
                total_copies = b.Copies.Count,
                available_copies = b.Copies.Count(
                    c => c.status == "available"
                ),
                copies = b.Copies.Select(c => new
                {
                    c.copy_id,
                    c.barcode,
                    c.status
                }).ToList()
            })
            .FirstOrDefaultAsync();

        if (book == null)
            return NotFound("Book does not exist.");

        return Ok(book);
    }
}