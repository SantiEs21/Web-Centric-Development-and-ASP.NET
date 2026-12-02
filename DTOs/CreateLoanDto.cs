using System.ComponentModel.DataAnnotations;

namespace TodoApi.DTOs
{
    public class CreateLoanDto
    {
        [Range(1, int.MaxValue)]
        public int user_id { get; set; }

        [Range(1, int.MaxValue)]
        public int copy_id { get; set; }
    }
}