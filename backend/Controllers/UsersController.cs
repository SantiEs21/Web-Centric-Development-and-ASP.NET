using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TodoApi.Data;
using TodoApi.Models;
using TodoApi.DTOs;
using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;

namespace TodoApi.Controllers
{
    [ApiController]
    [Route("api/users")]
    public class UsersController : ControllerBase
    {
        private readonly LibraryContext cntxt;

        public UsersController(LibraryContext context)
        {
            cntxt = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetUsers()
        {
            var users = await cntxt.LibraryUsers.AsNoTracking()
                .Select(u => new
                {
                    u.user_id,
                    u.name,
                    u.email,
                    u.phone,

                    card = u.Card == null ? null : new
                    {
                        u.Card.card_id,
                        u.Card.status
                    },

                    total_loans = u.Loans.Count,

                    open_loans = u.Loans.Count(
                        l => l.return_date == null
                    )
                })
                .ToListAsync();

            return Ok(users);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetUserById(int id)
        {
            var user = await cntxt.LibraryUsers.AsNoTracking().Where(u => u.user_id == id)
            .Select(u => new
            {
                u.user_id,
                u.name,
                u.email,
                u.phone,

                card = u.Card == null ? null : new
                {
                    u.Card.card_id,
                    u.Card.registration_date,
                    u.Card.status
                },

                total_loans = u.Loans.Count,

                open_loans = u.Loans.Count(
                        l => l.return_date == null
                    )
            }).FirstOrDefaultAsync();

            if (user == null)
                return NotFound("User does not exist.");

            return Ok(user);
        }

        [HttpPost]
        public async Task<IActionResult> CreateUser(CreateUserDto dto)
        {
            var email = dto.email.Trim().ToLowerInvariant();

            var emailExists = await cntxt.LibraryUsers.AnyAsync(u => u.email.ToLower() == email);

            if (emailExists)
                return Conflict("Email already registered.");

            var user = new LibraryUser
            {
                name = dto.name.Trim(),
                email = email,
                phone = dto.phone.Trim()
            };

            cntxt.LibraryUsers.Add(user);

            try
            {
                await cntxt.SaveChangesAsync();
            }
            catch (DbUpdateException)
            {
                // Otra peticion guardo el mismo valor a la vez: lo frena el indice unico.
                return Conflict("Email already registered.");
            }

            return CreatedAtAction(
                nameof(GetUserById),
                new { id = user.user_id },
                new
                {
                    user.user_id,
                    user.name,
                    user.email,
                    user.phone
                }
            );
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateUser(int id, UpdateUserDto dto)
        {
            var user = await cntxt.LibraryUsers.FirstOrDefaultAsync(u => u.user_id == id);

            if (user == null)
                return NotFound("User does not exist.");

            var email = dto.email.Trim().ToLowerInvariant();

            var emailExists = await cntxt.LibraryUsers.AnyAsync(u => u.email.ToLower() == email && u.user_id != id);

            if (emailExists)
                return Conflict("Email already registered.");

            user.name = dto.name.Trim();
            user.email = email;
            user.phone = dto.phone.Trim();

            try
            {
                await cntxt.SaveChangesAsync();
            }
            catch (DbUpdateException)
            {
                // Otra peticion guardo el mismo valor a la vez: lo frena el indice unico.
                return Conflict("Email already registered.");
            }

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var user = await cntxt.LibraryUsers.FirstOrDefaultAsync(u => u.user_id == id);

            if (user == null)
                return NotFound("User does not exist.");

            var hasLoans = await cntxt.Loans.AnyAsync(l => l.user_id == id);

            if (hasLoans)
                return Conflict("Cannot delete a user with loan history.");

            var hasCard = await cntxt.UserCards.AnyAsync(c => c.user_id == id);

            if (hasCard)
                return Conflict("Cannot delete a user with a registered card.");

            cntxt.LibraryUsers.Remove(user);

            await cntxt.SaveChangesAsync();

            return NoContent();
        }

        [HttpGet("{id}/card")]
        public async Task<IActionResult> GetUserCard(int id)
        {
            var user = await cntxt.LibraryUsers.AsNoTracking().Where(u => u.user_id == id)
                .Select(u => new
                {
                    u.user_id,
                    u.name,

                    card = u.Card == null ? null : new
                    {
                        u.Card.card_id,
                        u.Card.registration_date,
                        u.Card.status
                    }
                })
                .FirstOrDefaultAsync();

            if (user == null)
                return NotFound("User does not exist.");

            if (user.card == null)
                return NotFound("User does not have a registered card.");

            return Ok(user);
        }

        [HttpGet("{id:int}/loans")]
        public async Task<IActionResult> GetUserLoans(int id)
        {
            var userExists = await cntxt.LibraryUsers.AnyAsync(u => u.user_id == id);

            if (!userExists)
                return NotFound("User does not exist.");

            var now = DateTime.UtcNow;

            var loans = await cntxt.Loans.AsNoTracking().Where(l => l.user_id == id)
                .OrderByDescending(l => l.loan_date)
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

                    copy = new
                    {
                        l.Copy.copy_id,
                        l.Copy.barcode
                    },

                    book = new
                    {
                        l.Copy.Book.book_id,
                        l.Copy.Book.title
                    },

                    fines = l.Fines.Select(f => new
                    {
                        f.fine_id,
                        f.amount,
                        f.paid
                    }).ToList()
                })
                .ToListAsync();

            return Ok(loans);
        }

        [HttpGet("{id:int}/fines")]
        public async Task<IActionResult> GetUserFines(int id)
        {
            var user = await cntxt.LibraryUsers.AsNoTracking().Where(u => u.user_id == id)
                .Select(u => new
                {
                    u.user_id,
                    u.name
                })
                .FirstOrDefaultAsync();

            if (user == null)
                return NotFound("User does not exist.");

            var fines = await cntxt.Fines.AsNoTracking().Where(f => f.Loan.user_id == id)
                .Select(f => new
                {
                    f.fine_id,
                    f.amount,
                    f.paid,
                    f.loan_id,

                    book = new
                    {
                        f.Loan.Copy.Book.book_id,
                        f.Loan.Copy.Book.title
                    }
                })
                .ToListAsync();

            return Ok(new
            {
                user.user_id,
                user.name,

                total_fines = fines.Count,

                unpaid_fines = fines.Count(f => !f.paid),

                total_amount = fines.Sum(f => f.amount),

                outstanding_amount = fines
                    .Where(f => !f.paid)
                    .Sum(f => f.amount),

                fines
            });
        }

        [HttpPost("Login")]
        public async Task<IActionResult> Login(LoginDto dto)
        {
            var email = dto.email.Trim().ToLowerInvariant();

            var user = await cntxt.LibraryUsers.FirstOrDefaultAsync(u => u.email.ToLower() == email);

            if(user == null || string.IsNullOrEmpty(user.password) || user.password != dto.password)
            {
                return Unauthorized("Invalid credentials");
            }

            return Ok(new
            {
                user.user_id,
                user.name,
                user.role
            });
        }
    }
}