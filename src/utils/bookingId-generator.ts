export function generateBookingId() {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let id = "";

    // Generate 3 random letters
    for (let i = 0; i < 3; i++) {
        id += letters[Math.floor(Math.random() * letters.length)];
    }

    // Generate 4 random digits
    id += Math.floor(Math.random() * 10000).toString().padStart(4, "0");
    return id;
}
