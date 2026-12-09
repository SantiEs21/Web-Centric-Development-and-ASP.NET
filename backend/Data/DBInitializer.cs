using TodoApi.Models;

namespace TodoApi.Data;

public static class DBInitializer
{
    public static void Initialize(LibraryContext context)
    {
        var today = DateTime.UtcNow.Date;
        var orwell = new Author { name = "George Orwell", city = "London" };
        var rowling = new Author { name = "J.K. Rowling", city = "Edinburgh" };
        var dystopia = new Category { name = "Dystopian fiction" };
        var fantasy = new Category { name = "Fantasy" };

        var book1984 = new Book
        {
            title = "1984", publication_year = 1949, Author = orwell,
            Category = dystopia
        };
        var bookHarryPotter = new Book
        {
            title = "Harry Potter and the Philosopher's Stone", publication_year = 1997,
            Author = rowling, Category = fantasy
        };

        var copy1984 = new BookCopy { Book = book1984, barcode = "COPY-1984-001", status = "borrowed" };
        var availableCopy = new BookCopy { Book = book1984, barcode = "COPY-1984-002", status = "available" };
        var copyHarryPotter = new BookCopy { Book = bookHarryPotter, barcode = "COPY-HP-001", status = "borrowed" };

        // Demonstration accounts only. This is not production authentication.
        var enzo = new LibraryUser
        {
            name = "Enzo Tacla", email = "enzo.westphal@groupe-esigelec.org",
            phone = "123456789", password = "enzo123", role = "Admin"
        };
        var santiago = new LibraryUser
        {
            name = "Santiago Estrada", email = "roberto.estrada@groupe-esigelec.org",
            phone = "987654321", password = "santi123", role = "Member"
        };
        var enzoCard = new UserCard { User = enzo, registration_date = today, status = "active" };
        var santiagoCard = new UserCard { User = santiago, registration_date = today, status = "active" };
        var activeLoan = new Loan
        {
            User = enzo, Copy = copy1984, loan_date = today.AddDays(-3),
            due_date = today.AddDays(11), status = "active"
        };
        var overdueLoan = new Loan
        {
            User = santiago, Copy = copyHarryPotter, loan_date = today.AddDays(-20),
            due_date = today.AddDays(-6), status = "overdue"
        };
        var fine = new Fine { Loan = overdueLoan, amount = 5.00m, paid = false };

        // EF Core follows navigation properties and assigns foreign keys automatically.
        context.AddRange(orwell, rowling, dystopia, fantasy, book1984, bookHarryPotter,
            copy1984, availableCopy, copyHarryPotter, enzo, santiago, enzoCard,
            santiagoCard, activeLoan, overdueLoan, fine);
        context.SaveChanges();
    }
}
