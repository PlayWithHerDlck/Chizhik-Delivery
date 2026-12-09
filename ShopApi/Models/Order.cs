namespace ShopApi.Models;

public class Order
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string City { get; set; } = string.Empty;
    public decimal TotalPrice { get; set; }
    public string ItemsSummary { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public bool IsPickedUp { get; set; }
}
