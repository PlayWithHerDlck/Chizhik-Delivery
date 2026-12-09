using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopApi.Models;

namespace ShopApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly ShopContext _context;

    public AuthController(ShopContext context)
    {
        _context = context;
    }

    private async Task EnsureAdminExists()
    {
        if (!await _context.Users.AnyAsync(u => u.Login == "admin"))
        {
            _context.Users.Add(new User
            {
                Login = "admin",
                Password = "admin",
                DisplayName = "Администратор",
                Avatar = "🛠️",
                IsAdmin = true
            });
            await _context.SaveChangesAsync();
        }
    }

    [HttpPost("login")]
    public async Task<ActionResult<User>> Login([FromBody] User credentials)
    {
        await EnsureAdminExists();

        var user = await _context.Users.FirstOrDefaultAsync(
            u => u.Login == credentials.Login && u.Password == credentials.Password);

        if (user == null)
        {
            return Unauthorized("Неверный логин или пароль");
        }

        return Ok(user);
    }

    [HttpPost("register")]
    public async Task<ActionResult<User>> Register([FromBody] User newUser)
    {
        await EnsureAdminExists();

        if (await _context.Users.AnyAsync(u => u.Login == newUser.Login))
        {
            return BadRequest("Такой логин уже занят");
        }

        newUser.IsAdmin = false;
        if (string.IsNullOrWhiteSpace(newUser.DisplayName))
        {
            newUser.DisplayName = newUser.Login;
        }
        if (string.IsNullOrWhiteSpace(newUser.Avatar))
        {
            newUser.Avatar = "👤";
        }

        _context.Users.Add(newUser);
        await _context.SaveChangesAsync();
        return Ok(newUser);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<User>> UpdateProfile(int id, [FromBody] User updated)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return NotFound();

        user.DisplayName = updated.DisplayName;
        user.Avatar = updated.Avatar;
        if (!string.IsNullOrWhiteSpace(updated.Password))
        {
            user.Password = updated.Password;
        }

        await _context.SaveChangesAsync();
        return Ok(user);
    }
}
