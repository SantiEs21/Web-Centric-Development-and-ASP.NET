using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TodoApi.Data;
using TodoApi.Models;
using TodoApi.DTOs;

namespace TodoApi.Controllers
{
    [ApiController]
    [Route("api/bookcopies")]
    public class BookCopiesController : ControllerBase
    {
        private readonly LibraryContext cntxt;
        public BookCopiesController(LibraryContext context)
        {
            cntxt = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetBookCopies()
        {
            var copies = await cntxt.BookCopies.AsNoTracking().Select(c => new
            {
                c.copy_id,
                c.barcode,
                c.status,
                book = new
                {
                    c.Book.book_id,
                    c.Book.title,
                    c.Book.isbn
                }
            }).ToListAsync();

            return Ok(copies);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetBookCopyById(int id)
        {
            var copy = await cntxt.BookCopies.AsNoTracking().Where(c => c.copy_id == id).Select(c => new
            {
                c.copy_id,
                c.barcode,
                c.status,
                book = new
                {
                    c.Book.book_id,
                    c.Book.title,
                    c.Book.isbn
                }
            }).FirstOrDefaultAsync();

            if (copy == null)
                return NotFound("Book copy doesnt exit");

            return Ok(copy);
        }

        [HttpPost]
        public async Task<IActionResult> CreateBookCopy(CreateBookCopyDto dto)
        {
            var bookExists = await cntxt.Books.AnyAsync(b => b.book_id == dto.book_id);

            if (!bookExists)
                return BadRequest("Book does not exist.");

            var barcode = dto.barcode.Trim();

            var barcodeExists = await cntxt.BookCopies.AnyAsync(c => c.barcode == barcode);

            if (barcodeExists)
                return Conflict("Barcode already exists.");

            var copy = new BookCopy
            {
                book_id = dto.book_id,
                barcode = barcode,
                status = "available"
            };

            cntxt.BookCopies.Add(copy);

            try
            {
                await cntxt.SaveChangesAsync();
            }
            catch (DbUpdateException)
            {
                // Otra peticion guardo el mismo valor a la vez: lo frena el indice unico.
                return Conflict("Barcode already exists.");
            }

            return CreatedAtAction(
                nameof(GetBookCopyById),
                new { id = copy.copy_id },
                new
                {
                    copy.copy_id,
                    copy.book_id,
                    copy.barcode,
                    copy.status
                }
            );
        }
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateBookCopy(int id, UpdateBookCopyDto dto)
        {
            var copy = await cntxt.BookCopies.FirstOrDefaultAsync(c => c.copy_id == id);

            if (copy == null)
                return NotFound("Book copy does not exist.");

            var barcode = dto.barcode.Trim();

            var barcodeExists = await cntxt.BookCopies.AnyAsync(c => c.barcode == barcode && c.copy_id != id);

            if (barcodeExists)
                return Conflict("Barcode already exists.");

            copy.barcode = barcode;

            try
            {
                await cntxt.SaveChangesAsync();
            }
            catch (DbUpdateException)
            {
                // Otra peticion guardo el mismo valor a la vez: lo frena el indice unico.
                return Conflict("Barcode already exists.");
            }

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteBookCopy(int id)
        {
            var copy = await cntxt.BookCopies.FirstOrDefaultAsync(c => c.copy_id == id);

            if (copy == null)
                return NotFound("Book copy does not exist.");

            var hasLoans = await cntxt.Loans.AnyAsync(l => l.copy_id == id);

            if (hasLoans)
                return Conflict("Cannot delete a book copy with loan history.");

            cntxt.BookCopies.Remove(copy);

            await cntxt.SaveChangesAsync();

            return NoContent();
        }
    }
}