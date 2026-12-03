using System.ComponentModel.DataAnnotations;

namespace TodoApi.DTOs;

public class CreateUserCardDto
{
    [Range(1, int.MaxValue)]
    public int user_id {get; set;}
}

public class UpdateUserCardStatusDto
{
    [Required]
    [RegularExpression("^(active|inactive)$",
        ErrorMessage = "Status must be active or inactive.")]
    public string status {get; set;} = "";
}
