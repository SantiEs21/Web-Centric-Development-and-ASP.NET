using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TodoApi.Data;
using TodoApi.Models;

namespace TodoApi.Controllers
{
    [ApiController]
    [Route("api/fines")]
    public class FinesController : ControllerBase
    {
        private readonly LibraryContext cntxt;

        public FinesController(LibraryContext context)
        {
            cntxt = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetFines()
        {
            var fines = await cntxt.Fines.AsNoTracking()
                .Select(f => new
                {
                    f.fine_id,
                    f.amount,
                    f.paid,

                    loan = new
                    {
                        f.Loan.loan_id,
                        f.Loan.due_date,
                        f.Loan.return_date
                    },

                    user = new
                    {
                        f.Loan.User.user_id,
                        f.Loan.User.name
                    },

                    book = new
                    {
                        f.Loan.Copy.Book.book_id,
                        f.Loan.Copy.Book.title
                    }
                })
                .ToListAsync();

            return Ok(fines);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetFineById(int id)
        {
            var fine = await cntxt.Fines.AsNoTracking().Where(f => f.fine_id == id)
                .Select(f => new
                {
                    f.fine_id,
                    f.amount,
                    f.paid,

                    loan = new
                    {
                        f.Loan.loan_id,
                        f.Loan.loan_date,
                        f.Loan.due_date,
                        f.Loan.return_date
                    },

                    user = new
                    {
                        f.Loan.User.user_id,
                        f.Loan.User.name
                    },

                    book = new
                    {
                        f.Loan.Copy.Book.book_id,
                        f.Loan.Copy.Book.title
                    }
                })
                .FirstOrDefaultAsync();

            if (fine == null)
                return NotFound("Fine does not exist.");

            return Ok(fine);
        }

        [HttpGet("unpaid")]
        public async Task<IActionResult> GetUnpaidFines()
        {
            var fines = await cntxt.Fines.AsNoTracking().Where(f => !f.paid)
                .Select(f => new
                {
                    f.fine_id,
                    f.amount,
                    f.paid,

                    user = new
                    {
                        f.Loan.User.user_id,
                        f.Loan.User.name
                    },

                    loan = new
                    {
                        f.Loan.loan_id,
                        f.Loan.due_date,
                        f.Loan.return_date
                    },

                    book = new
                    {
                        f.Loan.Copy.Book.book_id,
                        f.Loan.Copy.Book.title
                    }
                })
                .ToListAsync();

            return Ok(fines);
        }

        [HttpPatch("{id:int}/pay")]
        public async Task<IActionResult> PayFine(int id)
        {
            var fine = await cntxt.Fines.AsNoTracking().FirstOrDefaultAsync(f => f.fine_id == id);

            if (fine == null)
                return NotFound("Fine does not exist.");

            if (fine.paid)
                return Conflict("Fine has already been paid.");

            var updatedRows = await cntxt.Fines.Where(f => f.fine_id == id && !f.paid)
                .ExecuteUpdateAsync(setters => setters
                    .SetProperty(f => f.paid, true));

            if (updatedRows == 0)
                return Conflict("Fine has already been paid.");

            return NoContent();
        }
    }
}