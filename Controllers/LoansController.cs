using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TodoApi.Data;
using TodoApi.Models;
using TodoApi.DTOs;

namespace TodoApi.Controllers
{
    [ApiController]
    [Route("api/loans")]
    public class LoansController : ControllerBase
    {
        private readonly LibraryContext cntxt;

        private const int LoanDurationDays = 14;
        private const decimal DailyFine = 0.50m;

        public LoansController(LibraryContext context)
        {
            cntxt = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetLoans()
        {
            var now = DateTime.UtcNow;

            var loans = await cntxt.Loans
                .AsNoTracking()
                .Select(l => new
                {
                    l.loan_id,
                    l.loan_date,
                    l.due_date,
                    l.return_date,

                    status = l.return_date != null
                        ? "returned"
                        : l.due_date < now
                            ? "overdue"
                            : "active",

                    user = new
                    {
                        l.User.user_id,
                        l.User.name
                    },

                    copy = new
                    {
                        l.Copy.copy_id,
                        l.Copy.barcode,

                        book = new
                        {
                            l.Copy.Book.book_id,
                            l.Copy.Book.title
                        }
                    }
                })
                .ToListAsync();

            return Ok(loans);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetLoanById(int id)
        {
            var now = DateTime.UtcNow;

            var loan = await cntxt.Loans
                .AsNoTracking()
                .Where(l => l.loan_id == id)
                .Select(l => new
                {
                    l.loan_id,
                    l.loan_date,
                    l.due_date,
                    l.return_date,

                    status = l.return_date != null
                        ? "returned"
                        : l.due_date < now
                            ? "overdue"
                            : "active",

                    user = new
                    {
                        l.User.user_id,
                        l.User.name
                    },

                    copy = new
                    {
                        l.Copy.copy_id,
                        l.Copy.barcode,

                        book = new
                        {
                            l.Copy.Book.book_id,
                            l.Copy.Book.title
                        }
                    },

                    fines = l.Fines.Select(f => new
                    {
                        f.fine_id,
                        f.amount,
                        f.paid
                    }).ToList()
                })
                .FirstOrDefaultAsync();

            if (loan == null)
                return NotFound("Loan does not exist.");

            return Ok(loan);
        }

        [HttpGet("active")]
        public async Task<IActionResult> GetActiveLoans()
        {
            var now = DateTime.UtcNow;

            var loans = await cntxt.Loans
                .AsNoTracking()
                .Where(l => l.return_date == null)
                .Select(l => new
                {
                    l.loan_id,
                    l.loan_date,
                    l.due_date,

                    status = l.due_date < now
                        ? "overdue"
                        : "active",

                    user = new
                    {
                        l.User.user_id,
                        l.User.name
                    },

                    book = new
                    {
                        l.Copy.Book.book_id,
                        l.Copy.Book.title
                    },

                    l.copy_id
                })
                .ToListAsync();

            return Ok(loans);
        }

        [HttpGet("overdue")]
        public async Task<IActionResult> GetOverdueLoans()
        {
            var now = DateTime.UtcNow;

            var loans = await cntxt.Loans
                .AsNoTracking()
                .Where(l => l.return_date == null
                         && l.due_date < now)
                .Select(l => new
                {
                    l.loan_id,
                    l.loan_date,
                    l.due_date,
                    status = "overdue",

                    user = new
                    {
                        l.User.user_id,
                        l.User.name
                    },

                    book = new
                    {
                        l.Copy.Book.book_id,
                        l.Copy.Book.title
                    },

                    l.copy_id
                })
                .ToListAsync();

            return Ok(loans);
        }

        [HttpPost]
        public async Task<IActionResult> CreateLoan(
            CreateLoanDto dto)
        {
            await using var transaction =
                await cntxt.Database.BeginTransactionAsync();

            var user = await cntxt.LibraryUsers
                .Include(u => u.Card)
                .FirstOrDefaultAsync(
                    u => u.user_id == dto.user_id);

            if (user == null)
                return BadRequest("User does not exist.");

            if (user.Card == null)
                return Conflict(
                    "User does not have a registered card.");

            if (user.Card.status != "active")
                return Conflict("User card is inactive.");

            var copyExists = await cntxt.BookCopies
                .AnyAsync(c => c.copy_id == dto.copy_id);

            if (!copyExists)
                return BadRequest("Book copy does not exist.");

            var hasOpenLoan = await cntxt.Loans
                .AnyAsync(l => l.copy_id == dto.copy_id
                            && l.return_date == null);

            if (hasOpenLoan)
                return Conflict(
                    "Book copy already has an open loan.");

            var updatedRows = await cntxt.BookCopies
                .Where(c => c.copy_id == dto.copy_id
                         && c.status == "available")
                .ExecuteUpdateAsync(setters => setters
                    .SetProperty(c => c.status, "borrowed"));

            if (updatedRows == 0)
                return Conflict("Book copy is not available.");

            var now = DateTime.UtcNow;

            var loan = new Loan
            {
                user_id = dto.user_id,
                copy_id = dto.copy_id,
                loan_date = now,
                due_date = now.AddDays(LoanDurationDays),
                return_date = null,
                status = "active"
            };

            cntxt.Loans.Add(loan);

            await cntxt.SaveChangesAsync();
            await transaction.CommitAsync();

            return CreatedAtAction(
                nameof(GetLoanById),
                new { id = loan.loan_id },
                new
                {
                    loan.loan_id,
                    loan.user_id,
                    loan.copy_id,
                    loan.loan_date,
                    loan.due_date,
                    loan.status
                }
            );
        }

        [HttpPatch("{id:int}/return")]
        public async Task<IActionResult> ReturnLoan(int id)
        {
            await using var transaction =
                await cntxt.Database.BeginTransactionAsync();

            var loan = await cntxt.Loans
                .AsNoTracking()
                .FirstOrDefaultAsync(l => l.loan_id == id);

            if (loan == null)
                return NotFound("Loan does not exist.");

            if (loan.return_date != null)
                return Conflict(
                    "Book has already been returned.");

            var now = DateTime.UtcNow;

            var updatedRows = await cntxt.Loans
                .Where(l => l.loan_id == id
                         && l.return_date == null)
                .ExecuteUpdateAsync(setters => setters
                    .SetProperty(
                        l => l.return_date, (DateTime?)now)
                    .SetProperty(
                        l => l.status, "returned"));

            if (updatedRows == 0)
                return Conflict(
                    "Book has already been returned.");

            await cntxt.BookCopies
                .Where(c => c.copy_id == loan.copy_id)
                .ExecuteUpdateAsync(setters => setters
                    .SetProperty(c => c.status, "available"));

            int overdueDays = 0;
            decimal fineAmount = 0;

            if (now > loan.due_date)
            {
                overdueDays = (int)Math.Ceiling(
                    (now - loan.due_date).TotalDays);

                fineAmount = overdueDays * DailyFine;

                var existingFine = await cntxt.Fines
                    .FirstOrDefaultAsync(f => f.loan_id == id);

                if (existingFine != null)
                {
                    // Si ya habia una multa sin pagar, se actualiza al
                    // importe real del retraso. Una multa ya pagada no se toca.
                    if (!existingFine.paid)
                        existingFine.amount = fineAmount;
                }
                else
                {
                    var fine = new Fine
                    {
                        loan_id = id,
                        amount = fineAmount,
                        paid = false
                    };

                    cntxt.Fines.Add(fine);
                }
            }

            await cntxt.SaveChangesAsync();
            await transaction.CommitAsync();

            var fines = await cntxt.Fines
                .AsNoTracking()
                .Where(f => f.loan_id == id)
                .Select(f => new
                {
                    f.fine_id,
                    f.amount,
                    f.paid
                })
                .ToListAsync();

            return Ok(new
            {
                loan_id = id,
                return_date = now,
                status = "returned",
                overdue_days = overdueDays,
                calculated_fine = fineAmount,
                fines
            });
        }
    }
}