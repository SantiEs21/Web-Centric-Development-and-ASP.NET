using System.ComponentModel.DataAnnotations;

namespace TodoApi.DTOs
{
    public class UpdateUserCardStatusDto
    {
        [Required]
        [RegularExpression("^(active|inactive)$",
            ErrorMessage = "Status must be active or inactive.")]
        public string status {get; set;} = "";
    }
}