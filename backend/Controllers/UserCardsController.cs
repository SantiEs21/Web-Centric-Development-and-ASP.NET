using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TodoApi.Data;
using TodoApi.Models;
using TodoApi.DTOs;

namespace TodoApi.Controllers
{
    [ApiController]
    [Route("api/usercards")]
    public class UserCardsController : ControllerBase
    {
        private readonly LibraryContext cntxt;

        public UserCardsController(LibraryContext context)
        {
            cntxt = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetUserCards()
        {
            var cards = await cntxt.UserCards.AsNoTracking()
                .Select(c => new
                {
                    c.card_id,
                    c.registration_date,
                    c.status,

                    user = new
                    {
                        c.User.user_id,
                        c.User.name,
                        c.User.email
                    }
                })
                .ToListAsync();

            return Ok(cards);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetUserCardById(int id)
        {
            var card = await cntxt.UserCards.AsNoTracking().Where(c => c.card_id == id)
                .Select(c => new
                {
                    c.card_id,
                    c.registration_date,
                    c.status,

                    user = new
                    {
                        c.User.user_id,
                        c.User.name,
                        c.User.email
                    }
                })
                .FirstOrDefaultAsync();

            if (card == null)
                return NotFound("User card does not exist.");

            return Ok(card);
        }
        [HttpPost]
        public async Task<IActionResult> CreateUserCard(CreateUserCardDto dto)
        {
            var userExists = await cntxt.LibraryUsers.AnyAsync(u => u.user_id == dto.user_id);

            if (!userExists)
                return BadRequest("User does not exist.");

            var cardExists = await cntxt.UserCards.AnyAsync(c => c.user_id == dto.user_id);

            if (cardExists)
                return Conflict("User already has a registered card.");

            var card = new UserCard
            {
                user_id = dto.user_id,
                registration_date = DateTime.UtcNow,
                status = "active"
            };

            cntxt.UserCards.Add(card);

            await cntxt.SaveChangesAsync();

            return CreatedAtAction(
                nameof(GetUserCardById),
                new { id = card.card_id },
                new
                {
                    card.card_id,
                    card.user_id,
                    card.registration_date,
                    card.status
                }
            );
        }

        [HttpPatch("{id}/status")]
        public async Task<IActionResult> UpdateUserCardStatus(int id, UpdateUserCardStatusDto dto)
        {
            var card = await cntxt.UserCards.FirstOrDefaultAsync(c => c.card_id == id);

            if (card == null)
                return NotFound("User card does not exist.");

            card.status = dto.status;

            await cntxt.SaveChangesAsync();

            return NoContent();
        }
    }
}