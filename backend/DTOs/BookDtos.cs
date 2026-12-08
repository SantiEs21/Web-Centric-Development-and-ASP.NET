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

    // On update: null preserves existing categories; [] removes all associations.
    public List<int>? category_ids { get; set; }
}
