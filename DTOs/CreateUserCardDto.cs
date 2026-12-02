using System.ComponentModel.DataAnnotations;

namespace TodoApi.DTOs
{
    public class CreateUserCardDto
    {
        [Range(1, int.MaxValue)]
        public int user_id {get; set;}
    }
}