using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
namespace TodoApi.Models;

public class LibraryUser
{
    [Key]
    public int user_id{get; set;}
    public string name{get; set;} = "";
    public string email{get; set;} = "";
    public string phone{get; set;} = "";
    public UserCard? Card{get; set;}
    public List<Loan> Loans{get; set;} = new();
    
    [JsonIgnore]
    public string password {get; set;} = "";
    public string role {get; set;} = "Member";
}