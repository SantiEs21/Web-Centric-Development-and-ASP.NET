using System.ComponentModel.DataAnnotations;

namespace TodoApi.DTOs
{
    public class UpdateUserDto
    {
        [Required]
        public string name {get; set;} = "";

        [Required]
        [EmailAddress]
        public string email {get; set;} = "";

        public string phone {get; set;} = "";
    }
}