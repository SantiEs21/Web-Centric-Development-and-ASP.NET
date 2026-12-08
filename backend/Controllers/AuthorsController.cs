using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TodoApi.Data;
using TodoApi.DTOs;
using TodoApi.Models;

namespace TodoApi.Controllers;

[ApiController]
[Route("api/authors")]
public class AuthorsController : ControllerBase
{
    private readonly LibraryContext cntxt;

    public AuthorsController(LibraryContext context)
    {
        cntxt = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAuthors()
    {
        var authors = await cntxt.Authors.AsNoTracking().Select(a => new
            {
                a.author_id,
                a.name,
                a.city,
                total_books = a.Books.Count
            })
            .ToListAsync();

        return Ok(authors);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetAuthorById(int id)
    {
        var author = await cntxt.Authors
            .AsNoTracking()
            .Where(a => a.author_id == id)
            .Select(a => new
            {
                a.author_id,
                a.name,
                a.city,
                total_books = a.Books.Count,
                books = a.Books.Select(b => new
                {
                    b.book_id,
                    b.title,
                    b.publication_year
                }).ToList()
            })
            .FirstOrDefaultAsync();

        if (author == null)
        {
            return NotFound("Author does not exist.");
        }

        return Ok(author);
    }

    [HttpPost]
    public async Task<IActionResult> CreateAuthor(CreateAuthorDto dto)
    {
        var author = new Author
        {
            name = dto.name.Trim(),
            city = dto.city.Trim()
        };

        cntxt.Authors.Add(author);
        await cntxt.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetAuthorById),
            new { id = author.author_id },
            new { author.author_id, author.name }
        );
    }

}
