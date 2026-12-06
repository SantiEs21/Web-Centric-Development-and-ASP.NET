using System.ComponentModel.DataAnnotations;

namespace TodoApi.DTOs;

public class CreateUserDto
{
    [Required]
    public string name {get; set;} = "";

    [Required]
    [EmailAddress]
    public string email {get; set;} = "";

    public string phone {get; set;} = "";
}

public class UpdateUserDto
{
    [Required]
    public string name {get; set;} = "";

    [Required]
    [EmailAddress]
    public string email {get; set;} = "";

    public string phone {get; set;} = "";
}

public class LoginDto
{
    [Required]
    public string email {get;set;} = "";
    [Required]
    public string password {get;set;} = "";
}