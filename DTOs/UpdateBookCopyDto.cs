using System.ComponentModel.DataAnnotations;

namespace TodoApi.DTOs
{
    public class UpdateBookCopyDto
    {
        [Required]
        public string barcode { get; set; } = "";
    }
}