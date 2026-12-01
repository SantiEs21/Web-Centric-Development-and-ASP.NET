using System.ComponentModel.DataAnnotations;
namespace TodoApi.DTOs;

public class UpdateCategoryDto
{
    [Required]
    public string name { get; set; } = "";
}
