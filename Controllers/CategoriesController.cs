using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TodoApi.Data;
using TodoApi.DTOs;
using TodoApi.Models;

namespace TodoApi.Controllers;

[ApiController]
[Route("api/categories")]
public class CategoriesController : ControllerBase
{
    private readonly LibraryContext cntxt;

    public CategoriesController(LibraryContext context)
    {
        cntxt = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetCategories()
    {
        var categories = await cntxt.Categories
            .AsNoTracking()
            .Select(c => new
            {
                c.category_id,
                c.name,
                total_books = c.Books.Count
            })
            .ToListAsync();

        return Ok(categories);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetCategoryById(int id)
    {
        var category = await cntxt.Categories
            .AsNoTracking()
            .Where(c => c.category_id == id)
            .Select(c => new
            {
                c.category_id,
                c.name,
                total_books = c.Books.Count,
                books = c.Books.Select(b => new
                {
                    b.book_id,
                    b.title,
                    b.publication_year
                }).ToList()
            })
            .FirstOrDefaultAsync();

        if (category == null)
        {
            return NotFound("Category does not exist.");
        }

        return Ok(category);
    }

    [HttpPost]
    public async Task<IActionResult> CreateCategory(CreateCategoryDto dto)
    {
        var name = dto.name.Trim();

        var categoryExists = await cntxt.Categories.AnyAsync(c => c.name.ToLower() == name.ToLower());

        if (categoryExists)
        {
            return Conflict("Category already exists.");
        }

        var category = new Category
        {
            name = name
        };

        cntxt.Categories.Add(category);
        try
        {
            await cntxt.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            // Otra peticion guardo el mismo valor a la vez: lo frena el indice unico.
            return Conflict("Category already exists.");
        }

        return CreatedAtAction(
            nameof(GetCategoryById),
            new { id = category.category_id },
            new { category.category_id, category.name }
        );
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateCategory(int id, UpdateCategoryDto dto)
    {
        var category = await cntxt.Categories.FirstOrDefaultAsync(c => c.category_id == id);

        if (category == null)
        {
            return NotFound("Category does not exist.");
        }

        var name = dto.name.Trim();

        var categoryExists = await cntxt.Categories
            .AnyAsync(c =>
                c.category_id != id &&
                c.name.ToLower() == name.ToLower());

        if (categoryExists)
        {
            return Conflict("Category already exists.");
        }

        category.name = name;

        try
        {
            await cntxt.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            // Otra peticion guardo el mismo valor a la vez: lo frena el indice unico.
            return Conflict("Category already exists.");
        }

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteCategory(int id)
    {
        var category = await cntxt.Categories
            .Include(c => c.Books)
            .FirstOrDefaultAsync(c => c.category_id == id);

        if (category == null)
        {
            return NotFound("Category does not exist.");
        }

        if (category.Books.Any())
        {
            return Conflict("Cannot delete a category with registered books.");
        }

        cntxt.Categories.Remove(category);
        await cntxt.SaveChangesAsync();

        return NoContent();
    }
}
