using System.ComponentModel.DataAnnotations;

namespace TodoApi.DTOs;

public class CreateBookCopyDto
{
    [Range(1, int.MaxValue)]
    public int book_id {get; set;}

    [Required]
    public string barcode {get; set;} = "";
}

public class UpdateBookCopyDto
{
    [Required]
    public string barcode { get; set; } = "";
}
