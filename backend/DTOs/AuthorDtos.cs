using System.ComponentModel.DataAnnotations;

namespace TodoApi.DTOs;

public class CreateAuthorDto
{
    [Required]
    public string name { get; set; } = "";
    public string city { get; set; } = "";
}

public class UpdateAuthorDto
{
    [Required]
    public string name { get; set; } = "";
    public string city { get; set; } = "";
}
