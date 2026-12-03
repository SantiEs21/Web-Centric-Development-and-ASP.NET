using System.ComponentModel.DataAnnotations;

namespace TodoApi.DTOs;

public class CreateCategoryDto
{
    [Required]
    public string name { get; set; } = "";
}

public class UpdateCategoryDto
{
    [Required]
    public string name { get; set; } = "";
}
