using System.ComponentModel.DataAnnotations;

namespace TodoApi.DTOs;

public class BookDto
{
    [Range(1, int.MaxValue)]
    public int author_id { get; set; }

    [Required]
    public string title { get; set; } = "";

    [Range(1, 9999)]
    public int publication_year { get; set; }

    [Range(1, int.MaxValue)]
    public int category_id { get; set; }
}
